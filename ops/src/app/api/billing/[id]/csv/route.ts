import { NextResponse } from "next/server";
import { getSessionUser, isOfficeRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { invoiceToQuickBooksCsv } from "@/lib/billing";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user || !isOfficeRole(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { lines: true },
  });
  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const customer = await prisma.customer.findUnique({
    where: { id: invoice.customerId },
  });

  const csv = invoiceToQuickBooksCsv(invoice, customer?.name || invoice.customerId);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.csv"`,
    },
  });
}
