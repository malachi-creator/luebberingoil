import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.invoiceLine.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.gallonLedgerEntry.deleteMany();
  await prisma.deliveryTicketLine.deleteMany();
  await prisma.deliveryTicket.deleteMany();
  await prisma.orderLine.deleteMany();
  await prisma.order.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.inventoryLot.deleteMany();
  await prisma.inventoryLocation.deleteMany();
  await prisma.tankReading.deleteMany();
  await prisma.tank.deleteMany();
  await prisma.site.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.priceRule.deleteMany();
  await prisma.basePrice.deleteMany();
  await prisma.compartment.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.truck.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.product.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@luebberingoil.com",
      name: "Office Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  const office = await prisma.user.create({
    data: {
      email: "office@luebberingoil.com",
      name: "Dispatch Office",
      passwordHash,
      role: "OFFICE",
    },
  });

  const driverUser = await prisma.user.create({
    data: {
      email: "driver@luebberingoil.com",
      name: "Mike Driver",
      passwordHash,
      role: "DRIVER",
    },
  });

  const gas = await prisma.product.create({
    data: { sku: "GAS-87", name: "Regular Gasoline", unit: "GALLON" },
  });
  const diesel = await prisma.product.create({
    data: { sku: "DSL-2", name: "Diesel #2", unit: "GALLON" },
  });
  const def = await prisma.product.create({
    data: { sku: "DEF-BULK", name: "DEF Bulk", unit: "GALLON" },
  });
  const lube = await prisma.product.create({
    data: { sku: "LUBE-15W40", name: "15W-40 Engine Oil", unit: "EACH" },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.basePrice.createMany({
    data: [
      { productId: gas.id, effectiveOn: today, pricePerUnit: 2.45 },
      { productId: diesel.id, effectiveOn: today, pricePerUnit: 2.85 },
      { productId: def.id, effectiveOn: today, pricePerUnit: 2.1 },
      { productId: lube.id, effectiveOn: today, pricePerUnit: 18.5 },
    ],
  });

  const farm = await prisma.customer.create({
    data: {
      accountCode: "C-1001",
      name: "Hartmann Farms",
      phone: "(573) 555-0101",
      email: "ops@hartmannfarms.example",
      creditLimit: 25000,
      arBalance: 4200,
    },
  });

  const fleet = await prisma.customer.create({
    data: {
      accountCode: "C-1002",
      name: "Mid-MO Fleet Services",
      phone: "(573) 555-0102",
      creditLimit: 50000,
      arBalance: 1200,
    },
  });

  const pastDue = await prisma.customer.create({
    data: {
      accountCode: "C-1003",
      name: "Over Limit Shop",
      phone: "(573) 555-0199",
      creditLimit: 1000,
      arBalance: 1850,
    },
  });

  await prisma.priceRule.createMany({
    data: [
      {
        productId: diesel.id,
        customerId: farm.id,
        ruleType: "RACK_PLUS",
        markup: 0.18,
        deliveryFee: 35,
      },
      {
        productId: gas.id,
        customerId: fleet.id,
        ruleType: "FIXED",
        fixedPrice: 2.69,
        deliveryFee: 25,
      },
    ],
  });

  const farmSite = await prisma.site.create({
    data: {
      customerId: farm.id,
      name: "Main Farm",
      address: "1200 County Rd 402",
      city: "Hartsburg",
      state: "MO",
      zip: "65039",
      accessNotes: "Gate code 4521. Diesel tank behind shop.",
    },
  });

  const fleetSite = await prisma.site.create({
    data: {
      customerId: fleet.id,
      name: "Yard A",
      address: "88 Industrial Dr",
      city: "Jefferson City",
      state: "MO",
      zip: "65101",
    },
  });

  const farmDieselTank = await prisma.tank.create({
    data: {
      siteId: farmSite.id,
      productId: diesel.id,
      name: "Diesel AST 1000",
      capacityGallons: 1000,
      currentGallons: 220,
      reorderPercent: 25,
    },
  });

  const farmGasTank = await prisma.tank.create({
    data: {
      siteId: farmSite.id,
      productId: gas.id,
      name: "Gas AST 500",
      capacityGallons: 500,
      currentGallons: 310,
      reorderPercent: 30,
    },
  });

  const fleetDieselTank = await prisma.tank.create({
    data: {
      siteId: fleetSite.id,
      productId: diesel.id,
      name: "Fleet Diesel 2000",
      capacityGallons: 2000,
      currentGallons: 1450,
      reorderPercent: 20,
    },
  });

  await prisma.tankReading.createMany({
    data: [
      {
        tankId: farmDieselTank.id,
        gallons: 220,
        percentFull: 22,
        source: "MANUAL_DIP",
        recordedBy: office.id,
      },
      {
        tankId: farmGasTank.id,
        gallons: 310,
        percentFull: 62,
        source: "MANUAL_DIP",
        recordedBy: office.id,
      },
      {
        tankId: fleetDieselTank.id,
        gallons: 1450,
        percentFull: 72.5,
        source: "ATG",
        recordedBy: admin.id,
      },
    ],
  });

  const farmContract = await prisma.contract.create({
    data: {
      customerId: farm.id,
      productId: diesel.id,
      name: "2026 Diesel Prebuy",
      prepaidGallons: 5000,
      remainingGallons: 5000,
      pricePerGallon: 2.75,
    },
  });

  await prisma.gallonLedgerEntry.create({
    data: {
      contractId: farmContract.id,
      productId: diesel.id,
      type: "PREBUY_PURCHASE",
      gallons: 5000,
      balanceAfter: 5000,
      notes: "Season prebuy deposit",
    },
  });

  const truck = await prisma.truck.create({
    data: {
      unitNumber: "T-12",
      name: "Tank Wagon 12",
      compartments: {
        create: [
          {
            label: "A",
            capacityGallons: 2000,
            productId: diesel.id,
            currentGallons: 1800,
          },
          {
            label: "B",
            capacityGallons: 1500,
            productId: gas.id,
            currentGallons: 900,
          },
        ],
      },
    },
    include: { compartments: true },
  });

  await prisma.driver.create({
    data: {
      userId: driverUser.id,
      truckId: truck.id,
      phone: "(573) 555-0144",
      licenseNo: "CDL-MO-4421",
    },
  });

  const plant = await prisma.inventoryLocation.create({
    data: { name: "Hartsburg Bulk Plant", type: "PLANT" },
  });
  const warehouse = await prisma.inventoryLocation.create({
    data: { name: "Lube Warehouse", type: "WAREHOUSE" },
  });
  const truckLoc = await prisma.inventoryLocation.create({
    data: { name: "Truck T-12", type: "TRUCK", truckId: truck.id },
  });

  await prisma.inventoryLot.createMany({
    data: [
      { locationId: plant.id, productId: diesel.id, quantity: 18000 },
      { locationId: plant.id, productId: gas.id, quantity: 12000 },
      { locationId: plant.id, productId: def.id, quantity: 2500 },
      { locationId: warehouse.id, productId: lube.id, quantity: 144 },
      { locationId: truckLoc.id, productId: diesel.id, quantity: 1800 },
      { locationId: truckLoc.id, productId: gas.id, quantity: 900 },
    ],
  });

  await prisma.inventoryMovement.create({
    data: {
      type: "PURCHASE_BOL",
      productId: diesel.id,
      quantity: 8000,
      toLocationId: plant.id,
      bolNumber: "BOL-77821",
      createdById: admin.id,
      reason: "Terminal lift — Jefferson City",
    },
  });

  console.log("Seed complete");
  console.log("Logins (password: password123):");
  console.log("  admin@luebberingoil.com");
  console.log("  office@luebberingoil.com");
  console.log("  driver@luebberingoil.com");
  console.log({ farmDieselTank: farmDieselTank.id, pastDue: pastDue.accountCode });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
