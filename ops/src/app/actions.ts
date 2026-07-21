"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { login, logout, requireOffice, requireUser } from "@/lib/auth";
import { resolvePrice } from "@/lib/pricing";
import {
  loadToTruck,
  recordAdjustment,
  recordPurchaseBol,
} from "@/lib/inventory";
import {
  completeTicket,
  createOrder,
  dispatchOrder,
  maybeAutoOrderFromTank,
} from "@/lib/delivery";
import { createInvoiceFromTickets, markInvoiceExported } from "@/lib/billing";
import { parseCsv, rowsToObjects } from "@/lib/csv";

export async function loginAction(formData: FormData): Promise<{ error: string } | void> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const result = await login(email, password);
  if ("error" in result && result.error) {
    return { error: result.error };
  }
  const user = result.user!;
  if (user.role === "DRIVER") redirect("/driver");
  redirect("/");
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}

export async function createBasePriceAction(formData: FormData) {
  await requireOffice();
  const productId = String(formData.get("productId"));
  const pricePerUnit = Number(formData.get("pricePerUnit"));
  const effectiveOn = new Date(String(formData.get("effectiveOn")));
  await prisma.basePrice.create({
    data: { productId, pricePerUnit, effectiveOn },
  });
  revalidatePath("/pricing");
}

export async function createPriceRuleAction(formData: FormData) {
  await requireOffice();
  const productId = String(formData.get("productId"));
  const customerId = String(formData.get("customerId") || "") || null;
  const ruleType = String(formData.get("ruleType") || "RACK_PLUS");
  const markup = Number(formData.get("markup") || 0);
  const fixedPriceRaw = formData.get("fixedPrice");
  const fixedPrice =
    fixedPriceRaw === null || fixedPriceRaw === ""
      ? null
      : Number(fixedPriceRaw);
  const deliveryFee = Number(formData.get("deliveryFee") || 0);
  const zone = String(formData.get("zone") || "") || null;

  await prisma.priceRule.create({
    data: {
      productId,
      customerId,
      zone,
      ruleType,
      markup,
      fixedPrice,
      deliveryFee,
    },
  });
  revalidatePath("/pricing");
}

export async function createProductAction(formData: FormData) {
  await requireOffice();
  await prisma.product.create({
    data: {
      sku: String(formData.get("sku")),
      name: String(formData.get("name")),
      unit: String(formData.get("unit") || "GALLON"),
    },
  });
  revalidatePath("/pricing");
}

export async function purchaseBolAction(formData: FormData) {
  const user = await requireOffice();
  await recordPurchaseBol({
    productId: String(formData.get("productId")),
    quantity: Number(formData.get("quantity")),
    toLocationId: String(formData.get("toLocationId")),
    bolNumber: String(formData.get("bolNumber") || "") || undefined,
    reason: String(formData.get("reason") || "") || undefined,
    createdById: user.id,
  });
  revalidatePath("/inventory");
}

export async function loadTruckAction(formData: FormData) {
  const user = await requireOffice();
  await loadToTruck({
    productId: String(formData.get("productId")),
    quantity: Number(formData.get("quantity")),
    fromLocationId: String(formData.get("fromLocationId")),
    toLocationId: String(formData.get("toLocationId")),
    truckId: String(formData.get("truckId") || "") || undefined,
    createdById: user.id,
  });
  revalidatePath("/inventory");
  revalidatePath("/trucks");
}

export async function adjustInventoryAction(formData: FormData) {
  const user = await requireOffice();
  await recordAdjustment({
    productId: String(formData.get("productId")),
    locationId: String(formData.get("locationId")),
    quantityDelta: Number(formData.get("quantityDelta")),
    reason: String(formData.get("reason") || "Adjustment"),
    createdById: user.id,
  });
  revalidatePath("/inventory");
}

export async function recordTankReadingAction(formData: FormData) {
  const user = await requireOffice();
  const tankId = String(formData.get("tankId"));
  const gallons = Number(formData.get("gallons"));
  const tank = await prisma.tank.findUniqueOrThrow({ where: { id: tankId } });
  const percentFull = (gallons / tank.capacityGallons) * 100;
  await prisma.tank.update({
    where: { id: tankId },
    data: { currentGallons: gallons },
  });
  await prisma.tankReading.create({
    data: {
      tankId,
      gallons,
      percentFull,
      source: String(formData.get("source") || "MANUAL_DIP"),
      notes: String(formData.get("notes") || "") || undefined,
      recordedBy: user.id,
    },
  });
  await maybeAutoOrderFromTank(tankId);
  const site = await prisma.site.findUniqueOrThrow({ where: { id: tank.siteId } });
  revalidatePath(`/customers/${site.customerId}`);
  revalidatePath("/customers");
  revalidatePath("/orders");
}

export async function addPrepaidGallonsAction(formData: FormData) {
  await requireOffice();
  const contractId = String(formData.get("contractId"));
  const gallons = Number(formData.get("gallons"));
  const contract = await prisma.contract.findUniqueOrThrow({
    where: { id: contractId },
  });
  const remaining = contract.remainingGallons + gallons;
  await prisma.contract.update({
    where: { id: contractId },
    data: {
      remainingGallons: remaining,
      prepaidGallons: contract.prepaidGallons + gallons,
    },
  });
  await prisma.gallonLedgerEntry.create({
    data: {
      contractId,
      productId: contract.productId,
      type: "PREBUY_PURCHASE",
      gallons,
      balanceAfter: remaining,
      notes: String(formData.get("notes") || "") || undefined,
    },
  });
  revalidatePath(`/customers`);
}

export async function createOrderAction(formData: FormData) {
  await requireOffice();
  const customerId = String(formData.get("customerId"));
  const productId = String(formData.get("productId"));
  const tankId = String(formData.get("tankId") || "") || undefined;
  const plannedGallons = Number(formData.get("plannedGallons"));
  const bypassCredit = formData.get("bypassCredit") === "on";
  const notes = String(formData.get("notes") || "") || undefined;

  await createOrder({
    customerId,
    notes,
    bypassCredit,
    lines: [{ productId, tankId, plannedGallons }],
  });
  revalidatePath("/orders");
  revalidatePath("/dispatch");
  redirect("/orders");
}

export async function dispatchOrderAction(formData: FormData) {
  await requireOffice();
  await dispatchOrder({
    orderId: String(formData.get("orderId")),
    truckId: String(formData.get("truckId")),
    driverUserId: String(formData.get("driverUserId")),
    stopSequence: Number(formData.get("stopSequence") || 1),
  });
  revalidatePath("/dispatch");
  revalidatePath("/orders");
  revalidatePath("/driver");
}

export async function releaseCreditHoldAction(formData: FormData) {
  await requireOffice();
  const orderId = String(formData.get("orderId"));
  await prisma.order.update({
    where: { id: orderId },
    data: { creditHold: false, status: "READY" },
  });
  revalidatePath("/orders");
  revalidatePath("/dispatch");
}

export async function startShiftAction(formData: FormData) {
  const user = await requireUser(["DRIVER", "ADMIN"]);
  const truckId = String(formData.get("truckId"));
  await prisma.shift.create({
    data: {
      driverUserId: user.id,
      truckId,
      startNotes: String(formData.get("startNotes") || "") || undefined,
    },
  });
  revalidatePath("/driver");
  revalidatePath("/trucks");
}

export async function endShiftAction(formData: FormData) {
  await requireUser(["DRIVER", "ADMIN"]);
  const shiftId = String(formData.get("shiftId"));
  const balanced = formData.get("balanced") === "on";
  await prisma.shift.update({
    where: { id: shiftId },
    data: {
      endedAt: new Date(),
      balanced,
      endNotes: String(formData.get("endNotes") || "") || undefined,
      varianceNotes: String(formData.get("varianceNotes") || "") || undefined,
    },
  });
  revalidatePath("/driver");
  revalidatePath("/trucks");
}

export async function completeTicketAction(formData: FormData) {
  const user = await requireUser(["DRIVER", "ADMIN", "OFFICE"]);
  const ticketId = String(formData.get("ticketId"));
  const ticket = await prisma.deliveryTicket.findUniqueOrThrow({
    where: { id: ticketId },
    include: { lines: true },
  });

  const lines = ticket.lines.map((line) => ({
    lineId: line.id,
    actualGallons: Number(formData.get(`gallons_${line.id}`) || line.plannedGallons),
  }));

  await completeTicket({
    ticketId,
    driverUserId: user.id,
    lines,
    signatureName: String(formData.get("signatureName") || "") || undefined,
    photoNote: String(formData.get("photoNote") || "") || undefined,
    notes: String(formData.get("notes") || "") || undefined,
    offlineId: String(formData.get("offlineId") || "") || undefined,
  });

  revalidatePath("/driver");
  revalidatePath("/orders");
  revalidatePath("/inventory");
  revalidatePath("/customers");
  revalidatePath("/billing");
}

export async function syncOfflineTicketAction(payload: {
  ticketId: string;
  lines: Array<{ lineId: string; actualGallons: number }>;
  signatureName?: string;
  notes?: string;
  photoNote?: string;
  offlineId: string;
}) {
  const user = await requireUser(["DRIVER", "ADMIN", "OFFICE"]);
  await completeTicket({
    ticketId: payload.ticketId,
    driverUserId: user.id,
    lines: payload.lines,
    signatureName: payload.signatureName,
    notes: payload.notes,
    photoNote: payload.photoNote,
    offlineId: payload.offlineId,
  });
  revalidatePath("/driver");
  return { ok: true };
}

export async function createInvoiceAction(formData: FormData) {
  await requireOffice();
  const ticketIds = formData.getAll("ticketId").map(String);
  const invoice = await createInvoiceFromTickets(ticketIds);
  revalidatePath("/billing");
  redirect(`/billing/${invoice.id}`);
}

export async function markExportedAction(formData: FormData) {
  await requireOffice();
  await markInvoiceExported(String(formData.get("invoiceId")), "QBO_CSV");
  revalidatePath("/billing");
}

export async function previewPriceAction(customerId: string, productId: string) {
  await requireOffice();
  return resolvePrice(productId, customerId);
}

export async function changePasswordAction(
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const user = await requireUser();
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (newPassword.length < 8) {
    return { error: "New password must be at least 8 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "New password and confirmation do not match." };
  }

  const dbUser = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  const ok = await bcrypt.compare(currentPassword, dbUser.passwordHash);
  if (!ok) return { error: "Current password is incorrect." };

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  revalidatePath("/settings");
  return { ok: true };
}

export async function importCustomersCsvAction(
  formData: FormData,
): Promise<{ error?: string; imported?: number }> {
  await requireOffice();
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose a CSV file." };
  const text = await file.text();
  const rows = rowsToObjects(parseCsv(text));
  if (rows.length === 0) {
    return { error: "CSV needs a header row and at least one data row." };
  }

  let imported = 0;
  for (const row of rows) {
    const accountCode = row.accountcode || row.account_code || row.code;
    const name = row.name || row.customer;
    if (!accountCode || !name) continue;

    await prisma.customer.upsert({
      where: { accountCode },
      create: {
        accountCode,
        name,
        phone: row.phone || null,
        email: row.email || null,
        creditLimit: Number(row.creditlimit || row.credit_limit || 0) || 0,
        arBalance: Number(row.arbalance || row.ar_balance || 0) || 0,
        notes: row.notes || null,
      },
      update: {
        name,
        phone: row.phone || undefined,
        email: row.email || undefined,
        creditLimit: row.creditlimit || row.credit_limit
          ? Number(row.creditlimit || row.credit_limit)
          : undefined,
        notes: row.notes || undefined,
      },
    });
    imported++;
  }

  revalidatePath("/customers");
  revalidatePath("/import");
  return { imported };
}

export async function importTanksCsvAction(
  formData: FormData,
): Promise<{ error?: string; imported?: number }> {
  await requireOffice();
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose a CSV file." };
  const text = await file.text();
  const rows = rowsToObjects(parseCsv(text));
  if (rows.length === 0) {
    return { error: "CSV needs a header row and at least one data row." };
  }

  let imported = 0;
  for (const row of rows) {
    const accountCode = row.accountcode || row.account_code || row.code;
    const siteName = row.site || row.sitename || "Main";
    const tankName = row.tank || row.tankname || row.name;
    const productSku = row.productsku || row.sku || row.product;
    const capacity = Number(row.capacity || row.capacitygallons || 0);
    const current = Number(row.current || row.currentgallons || 0);
    const reorder = Number(row.reorderpercent || row.reorder || 25) || 25;

    if (!accountCode || !tankName || !productSku || !capacity) continue;

    const customer = await prisma.customer.findUnique({ where: { accountCode } });
    const product = await prisma.product.findUnique({ where: { sku: productSku } });
    if (!customer || !product) continue;

    let site = await prisma.site.findFirst({
      where: { customerId: customer.id, name: siteName },
    });
    if (!site) {
      site = await prisma.site.create({
        data: {
          customerId: customer.id,
          name: siteName,
          address: row.address || null,
          city: row.city || null,
          state: row.state || "MO",
          zip: row.zip || null,
          accessNotes: row.accessnotes || row.access || null,
        },
      });
    }

    const existing = await prisma.tank.findFirst({
      where: { siteId: site.id, name: tankName },
    });

    if (existing) {
      await prisma.tank.update({
        where: { id: existing.id },
        data: {
          productId: product.id,
          capacityGallons: capacity,
          currentGallons: current,
          reorderPercent: reorder,
          accessNotes: row.accessnotes || row.access || existing.accessNotes,
        },
      });
    } else {
      await prisma.tank.create({
        data: {
          siteId: site.id,
          productId: product.id,
          name: tankName,
          capacityGallons: capacity,
          currentGallons: current,
          reorderPercent: reorder,
          accessNotes: row.accessnotes || row.access || null,
        },
      });
    }
    imported++;
  }

  revalidatePath("/customers");
  revalidatePath("/alerts");
  revalidatePath("/import");
  return { imported };
}

export async function createOrdersFromLowTanksAction() {
  await requireOffice();
  const tanks = await prisma.tank.findMany({
    where: { active: true },
    include: { site: true },
  });
  let created = 0;
  for (const tank of tanks) {
    const pct = (tank.currentGallons / tank.capacityGallons) * 100;
    if (pct > tank.reorderPercent) continue;
    const order = await maybeAutoOrderFromTank(tank.id);
    if (order) created++;
  }
  revalidatePath("/orders");
  revalidatePath("/alerts");
  revalidatePath("/dispatch");
  return { created };
}
