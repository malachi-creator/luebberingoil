import { prisma } from "./db";
import { resolvePrice } from "./pricing";
import { deliverFromTruck } from "./inventory";

function nextNumber(prefix: string) {
  const n = Date.now().toString().slice(-8);
  return `${prefix}-${n}`;
}

export async function creditCheck(customerId: string) {
  const customer = await prisma.customer.findUniqueOrThrow({ where: { id: customerId } });
  const overLimit = customer.arBalance > customer.creditLimit;
  return {
    ok: !overLimit,
    arBalance: customer.arBalance,
    creditLimit: customer.creditLimit,
    message: overLimit
      ? `Credit hold: AR $${customer.arBalance.toFixed(2)} exceeds limit $${customer.creditLimit.toFixed(2)}`
      : "OK",
  };
}

export async function createOrder(input: {
  customerId: string;
  source?: string;
  notes?: string;
  scheduledFor?: Date;
  lines: Array<{ productId: string; tankId?: string; plannedGallons: number }>;
  bypassCredit?: boolean;
}) {
  const credit = await creditCheck(input.customerId);
  const creditHold = !credit.ok && !input.bypassCredit;

  const pricedLines = await Promise.all(
    input.lines.map(async (line) => {
      const price = await resolvePrice(line.productId, input.customerId);
      return {
        productId: line.productId,
        tankId: line.tankId,
        plannedGallons: line.plannedGallons,
        unitPrice: price.unitPrice,
        deliveryFee: price.deliveryFee,
        priceSnapshot: price.snapshot,
      };
    }),
  );

  return prisma.order.create({
    data: {
      orderNumber: nextNumber("ORD"),
      customerId: input.customerId,
      source: input.source ?? "OFFICE",
      status: creditHold ? "ON_HOLD" : "READY",
      creditHold,
      notes: input.notes,
      scheduledFor: input.scheduledFor,
      lines: { create: pricedLines },
    },
    include: { lines: { include: { product: true, tank: true } }, customer: true },
  });
}

export async function dispatchOrder(input: {
  orderId: string;
  truckId: string;
  driverUserId: string;
  stopSequence?: number;
}) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: input.orderId },
    include: { lines: true },
  });

  if (order.creditHold) {
    throw new Error("Cannot dispatch order on credit hold");
  }

  const ticket = await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "DISPATCHED",
        truckId: input.truckId,
        driverUserId: input.driverUserId,
        stopSequence: input.stopSequence,
      },
    });

    return tx.deliveryTicket.create({
      data: {
        ticketNumber: nextNumber("TKT"),
        orderId: order.id,
        truckId: input.truckId,
        driverUserId: input.driverUserId,
        status: "PENDING",
        lines: {
          create: order.lines.map((l) => ({
            productId: l.productId,
            tankId: l.tankId,
            plannedGallons: l.plannedGallons,
            unitPrice: l.unitPrice,
            deliveryFee: l.deliveryFee,
          })),
        },
      },
      include: {
        lines: { include: { product: true, tank: { include: { site: true } } } },
        order: { include: { customer: true } },
      },
    });
  });

  return ticket;
}

export async function completeTicket(input: {
  ticketId: string;
  driverUserId: string;
  lines: Array<{ lineId: string; actualGallons: number }>;
  signatureName?: string;
  signatureData?: string;
  photoNote?: string;
  notes?: string;
  offlineId?: string;
  applyPrepaid?: boolean;
}) {
  const ticket = await prisma.deliveryTicket.findUniqueOrThrow({
    where: { id: input.ticketId },
    include: {
      lines: true,
      order: { include: { customer: true } },
      truck: { include: { locations: true } },
    },
  });

  if (ticket.status === "COMPLETED") {
    return ticket;
  }

  const truckLocation = ticket.truck?.locations[0];
  if (!truckLocation) {
    throw new Error("Truck inventory location not configured");
  }

  for (const update of input.lines) {
    const line = ticket.lines.find((l) => l.id === update.lineId);
    if (!line) continue;
    const gallons = update.actualGallons;
    const lineTotal = gallons * line.unitPrice + line.deliveryFee;

    await prisma.deliveryTicketLine.update({
      where: { id: line.id },
      data: { actualGallons: gallons, lineTotal },
    });

    await deliverFromTruck({
      productId: line.productId,
      quantity: gallons,
      truckLocationId: truckLocation.id,
      truckId: ticket.truckId ?? undefined,
      ticketId: ticket.id,
      createdById: input.driverUserId,
    });

    if (line.tankId) {
      const tank = await prisma.tank.findUniqueOrThrow({ where: { id: line.tankId } });
      const nextGallons = Math.min(tank.capacityGallons, tank.currentGallons + gallons);
      const percentFull = (nextGallons / tank.capacityGallons) * 100;
      await prisma.tank.update({
        where: { id: tank.id },
        data: { currentGallons: nextGallons },
      });
      await prisma.tankReading.create({
        data: {
          tankId: tank.id,
          gallons: nextGallons,
          percentFull,
          source: "DELIVERY",
          recordedBy: input.driverUserId,
          notes: `Delivery ticket ${ticket.ticketNumber}`,
        },
      });
    }

    if (input.applyPrepaid !== false) {
      const contract = await prisma.contract.findFirst({
        where: {
          customerId: ticket.order.customerId,
          productId: line.productId,
          active: true,
          remainingGallons: { gt: 0 },
        },
        orderBy: { startsOn: "asc" },
      });
      if (contract) {
        const draw = Math.min(contract.remainingGallons, gallons);
        const balanceAfter = contract.remainingGallons - draw;
        await prisma.contract.update({
          where: { id: contract.id },
          data: { remainingGallons: balanceAfter },
        });
        await prisma.gallonLedgerEntry.create({
          data: {
            contractId: contract.id,
            productId: line.productId,
            type: "DELIVERY_DRAWDOWN",
            gallons: -draw,
            balanceAfter,
            ticketId: ticket.id,
            notes: `Drawdown from ${ticket.ticketNumber}`,
          },
        });
      }
    }
  }

  const completed = await prisma.deliveryTicket.update({
    where: { id: ticket.id },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      startedAt: ticket.startedAt ?? new Date(),
      signatureName: input.signatureName,
      signatureData: input.signatureData,
      photoNote: input.photoNote,
      notes: input.notes,
      offlineId: input.offlineId,
    },
    include: {
      lines: { include: { product: true, tank: true } },
      order: { include: { customer: true } },
    },
  });

  await prisma.order.update({
    where: { id: ticket.orderId },
    data: { status: "COMPLETED" },
  });

  const deliveryTotal = completed.lines.reduce((s, l) => s + (l.lineTotal || 0), 0);
  await prisma.customer.update({
    where: { id: ticket.order.customerId },
    data: { arBalance: { increment: deliveryTotal } },
  });

  return completed;
}

export async function maybeAutoOrderFromTank(tankId: string) {
  const tank = await prisma.tank.findUniqueOrThrow({
    where: { id: tankId },
    include: { site: true, product: true },
  });
  const percent = (tank.currentGallons / tank.capacityGallons) * 100;
  if (percent > tank.reorderPercent) return null;

  const fillGallons = Math.max(0, tank.capacityGallons - tank.currentGallons);
  return createOrder({
    customerId: tank.site.customerId,
    source: "TANK_THRESHOLD",
    notes: `Auto-order: ${tank.name} at ${percent.toFixed(1)}% (threshold ${tank.reorderPercent}%)`,
    lines: [
      {
        productId: tank.productId,
        tankId: tank.id,
        plannedGallons: Math.round(fillGallons),
      },
    ],
  });
}
