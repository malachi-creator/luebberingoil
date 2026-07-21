import { prisma } from "./db";

function nextInvoiceNumber() {
  return `INV-${Date.now().toString().slice(-8)}`;
}

export async function createInvoiceFromTickets(ticketIds: string[]) {
  const tickets = await prisma.deliveryTicket.findMany({
    where: { id: { in: ticketIds }, status: "COMPLETED" },
    include: {
      lines: { include: { product: true } },
      order: true,
    },
  });

  if (tickets.length === 0) {
    throw new Error("No completed tickets selected");
  }

  const customerId = tickets[0].order.customerId;
  if (tickets.some((t) => t.order.customerId !== customerId)) {
    throw new Error("All tickets must belong to the same customer");
  }

  const lines = tickets.flatMap((t) =>
    t.lines.map((l) => ({
      ticketId: t.id,
      description: `${l.product.name} — ${t.ticketNumber}`,
      gallons: l.actualGallons ?? l.plannedGallons,
      unitPrice: l.unitPrice,
      amount: l.lineTotal || (l.actualGallons ?? l.plannedGallons) * l.unitPrice + l.deliveryFee,
    })),
  );

  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const dueAt = new Date();
  dueAt.setDate(dueAt.getDate() + 30);

  return prisma.invoice.create({
    data: {
      invoiceNumber: nextInvoiceNumber(),
      customerId,
      status: "OPEN",
      dueAt,
      subtotal,
      total: subtotal,
      lines: { create: lines },
    },
    include: { lines: true },
  });
}

/** QuickBooks-friendly CSV export (Invoice / InvoiceLine flat rows). */
export function invoiceToQuickBooksCsv(invoice: {
  invoiceNumber: string;
  customerId: string;
  issuedAt: Date;
  dueAt: Date | null;
  total: number;
  lines: Array<{
    description: string;
    gallons: number;
    unitPrice: number;
    amount: number;
  }>;
}, customerName: string) {
  const header = [
    "InvoiceNumber",
    "Customer",
    "InvoiceDate",
    "DueDate",
    "LineDescription",
    "Quantity",
    "Rate",
    "Amount",
  ].join(",");

  const rows = invoice.lines.map((l) =>
    [
      invoice.invoiceNumber,
      csvEscape(customerName),
      invoice.issuedAt.toISOString().slice(0, 10),
      invoice.dueAt ? invoice.dueAt.toISOString().slice(0, 10) : "",
      csvEscape(l.description),
      l.gallons.toFixed(2),
      l.unitPrice.toFixed(4),
      l.amount.toFixed(2),
    ].join(","),
  );

  return [header, ...rows].join("\n");
}

function csvEscape(value: string) {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function markInvoiceExported(invoiceId: string, format: string) {
  return prisma.invoice.update({
    where: { id: invoiceId },
    data: { exportedAt: new Date(), exportFormat: format, status: "EXPORTED" },
  });
}
