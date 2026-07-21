import { PrismaClient } from "@prisma/client";
import { completeTicket, createOrder, creditCheck, dispatchOrder } from "../src/lib/delivery";

const prisma = new PrismaClient();

async function main() {
  const farm = await prisma.customer.findUniqueOrThrow({ where: { accountCode: "C-1001" } });
  const pastDue = await prisma.customer.findUniqueOrThrow({ where: { accountCode: "C-1003" } });
  const diesel = await prisma.product.findUniqueOrThrow({ where: { sku: "DSL-2" } });
  const tank = await prisma.tank.findFirstOrThrow({
    where: { productId: diesel.id, site: { customerId: farm.id } },
  });
  const driver = await prisma.user.findUniqueOrThrow({
    where: { email: "driver@luebberingoil.com" },
    include: { driverProfile: true },
  });
  const truckId = driver.driverProfile!.truckId!;

  const hold = await creditCheck(pastDue.id);
  console.log("credit hold over-limit:", !hold.ok, hold.message);

  const beforeTank = tank.currentGallons;
  const contract = await prisma.contract.findFirstOrThrow({
    where: { customerId: farm.id, productId: diesel.id },
  });
  const beforePrepaid = contract.remainingGallons;

  const order = await createOrder({
    customerId: farm.id,
    lines: [{ productId: diesel.id, tankId: tank.id, plannedGallons: 100 }],
  });
  console.log("order", order.orderNumber, order.status, "price", order.lines[0].unitPrice);

  const ticket = await dispatchOrder({
    orderId: order.id,
    truckId,
    driverUserId: driver.id,
    stopSequence: 1,
  });
  console.log("ticket", ticket.ticketNumber);

  const done = await completeTicket({
    ticketId: ticket.id,
    driverUserId: driver.id,
    lines: [{ lineId: ticket.lines[0].id, actualGallons: 100 }],
    signatureName: "Test Customer",
  });
  console.log("completed", done.status, "total", done.lines[0].lineTotal);

  const tankAfter = await prisma.tank.findUniqueOrThrow({ where: { id: tank.id } });
  const contractAfter = await prisma.contract.findUniqueOrThrow({ where: { id: contract.id } });
  console.log("tank", beforeTank, "->", tankAfter.currentGallons);
  console.log("prepaid", beforePrepaid, "->", contractAfter.remainingGallons);

  if (tankAfter.currentGallons !== beforeTank + 100) throw new Error("tank not updated");
  if (contractAfter.remainingGallons !== beforePrepaid - 100) throw new Error("prepaid not drawn");
  console.log("SMOKE OK");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
