import { prisma } from "./db";

async function adjustLot(locationId: string, productId: string, delta: number) {
  const existing = await prisma.inventoryLot.findUnique({
    where: { locationId_productId: { locationId, productId } },
  });
  const next = (existing?.quantity ?? 0) + delta;
  if (next < -0.001) {
    throw new Error("Insufficient inventory for this movement");
  }
  if (existing) {
    return prisma.inventoryLot.update({
      where: { id: existing.id },
      data: { quantity: Math.max(0, next) },
    });
  }
  return prisma.inventoryLot.create({
    data: { locationId, productId, quantity: Math.max(0, next) },
  });
}

export async function recordPurchaseBol(input: {
  productId: string;
  quantity: number;
  toLocationId: string;
  bolNumber?: string;
  createdById?: string;
  reason?: string;
}) {
  await adjustLot(input.toLocationId, input.productId, input.quantity);
  return prisma.inventoryMovement.create({
    data: {
      type: "PURCHASE_BOL",
      productId: input.productId,
      quantity: input.quantity,
      toLocationId: input.toLocationId,
      bolNumber: input.bolNumber,
      createdById: input.createdById,
      reason: input.reason,
    },
  });
}

export async function loadToTruck(input: {
  productId: string;
  quantity: number;
  fromLocationId: string;
  toLocationId: string;
  truckId?: string;
  createdById?: string;
}) {
  await adjustLot(input.fromLocationId, input.productId, -input.quantity);
  await adjustLot(input.toLocationId, input.productId, input.quantity);

  if (input.truckId) {
    const compartment = await prisma.compartment.findFirst({
      where: { truckId: input.truckId, productId: input.productId },
    });
    if (compartment) {
      const next = compartment.currentGallons + input.quantity;
      if (next > compartment.capacityGallons + 0.01) {
        throw new Error("Compartment capacity exceeded");
      }
      await prisma.compartment.update({
        where: { id: compartment.id },
        data: { currentGallons: next },
      });
    }
  }

  return prisma.inventoryMovement.create({
    data: {
      type: "LOAD_TO_TRUCK",
      productId: input.productId,
      quantity: input.quantity,
      fromLocationId: input.fromLocationId,
      toLocationId: input.toLocationId,
      createdById: input.createdById,
    },
  });
}

export async function recordAdjustment(input: {
  productId: string;
  locationId: string;
  quantityDelta: number;
  reason: string;
  createdById?: string;
}) {
  await adjustLot(input.locationId, input.productId, input.quantityDelta);
  return prisma.inventoryMovement.create({
    data: {
      type: "ADJUSTMENT",
      productId: input.productId,
      quantity: input.quantityDelta,
      toLocationId: input.quantityDelta >= 0 ? input.locationId : undefined,
      fromLocationId: input.quantityDelta < 0 ? input.locationId : undefined,
      reason: input.reason,
      createdById: input.createdById,
    },
  });
}

export async function deliverFromTruck(input: {
  productId: string;
  quantity: number;
  truckLocationId: string;
  truckId?: string;
  ticketId?: string;
  createdById?: string;
}) {
  await adjustLot(input.truckLocationId, input.productId, -input.quantity);

  if (input.truckId) {
    const compartment = await prisma.compartment.findFirst({
      where: { truckId: input.truckId, productId: input.productId },
    });
    if (compartment) {
      await prisma.compartment.update({
        where: { id: compartment.id },
        data: { currentGallons: Math.max(0, compartment.currentGallons - input.quantity) },
      });
    }
  }

  return prisma.inventoryMovement.create({
    data: {
      type: "DELIVERY",
      productId: input.productId,
      quantity: input.quantity,
      fromLocationId: input.truckLocationId,
      ticketId: input.ticketId,
      createdById: input.createdById,
    },
  });
}

export async function getTruckBalance(truckId: string) {
  return prisma.truck.findUnique({
    where: { id: truckId },
    include: {
      compartments: { include: { product: true } },
      locations: { include: { lots: { include: { product: true } } } },
    },
  });
}
