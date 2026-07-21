import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, money, shortDate } from "@/lib/format";
import { createInvoiceAction } from "@/app/actions";

export default async function BillingPage() {
  const user = await requireOffice();

  const [tickets, invoices] = await Promise.all([
    prisma.deliveryTicket.findMany({
      where: {
        status: "COMPLETED",
        invoiceLines: { none: {} },
      },
      include: {
        order: { include: { customer: true } },
        lines: { include: { product: true } },
      },
      orderBy: { completedAt: "desc" },
    }),
    prisma.invoice.findMany({
      include: {
        lines: true,
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const customers = await prisma.customer.findMany();
  const customerName = Object.fromEntries(customers.map((c) => [c.id, c.name]));

  return (
    <AppShell
      user={user}
      title="Billing"
      subtitle="Turn completed tickets into invoices and export for QuickBooks."
    >
      <div className="stack">
        <form action={createInvoiceAction} className="panel stack">
          <h2 style={{ margin: 0 }}>Unbilled completed tickets</h2>
          <p className="muted" style={{ margin: 0 }}>
            Select tickets for one customer, then generate an invoice for QuickBooks CSV export.
          </p>
          {tickets.length === 0 ? (
            <p className="muted">No unbilled tickets.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th></th>
                    <th>Ticket</th>
                    <th>Customer</th>
                    <th>Completed</th>
                    <th>Lines</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => {
                    const total = t.lines.reduce((s, l) => s + (l.lineTotal || 0), 0);
                    return (
                      <tr key={t.id}>
                        <td>
                          <input type="checkbox" name="ticketId" value={t.id} />
                        </td>
                        <td>{t.ticketNumber}</td>
                        <td>{t.order.customer.name}</td>
                        <td>{shortDate(t.completedAt)}</td>
                        <td>
                          {t.lines
                            .map(
                              (l) =>
                                `${l.product.name} ${gallons(l.actualGallons ?? 0, 0)}`,
                            )
                            .join(", ")}
                        </td>
                        <td>{money(total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <button className="btn" type="submit" disabled={tickets.length === 0}>
            Create invoice
          </button>
        </form>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Invoices</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Issued</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td>{inv.invoiceNumber}</td>
                    <td>{customerName[inv.customerId] || inv.customerId}</td>
                    <td>{shortDate(inv.issuedAt)}</td>
                    <td>{money(inv.total)}</td>
                    <td>
                      <span className={`badge ${inv.status === "EXPORTED" ? "ok" : ""}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td>
                      <Link className="btn btn-secondary" href={`/billing/${inv.id}`}>
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
