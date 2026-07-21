import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, money, shortDate } from "@/lib/format";
import { markExportedAction } from "@/app/actions";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireOffice();
  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { lines: true },
  });
  if (!invoice) notFound();

  const customer = await prisma.customer.findUnique({
    where: { id: invoice.customerId },
  });

  return (
    <AppShell user={user} title={invoice.invoiceNumber}>
      <div className="stack">
        <div className="panel grid grid-3">
          <div className="stat">
            <span className="label">Customer</span>
            <span className="value" style={{ fontSize: "1.1rem" }}>
              {customer?.name || invoice.customerId}
            </span>
          </div>
          <div className="stat">
            <span className="label">Issued / due</span>
            <span className="value" style={{ fontSize: "1.1rem" }}>
              {shortDate(invoice.issuedAt)} / {shortDate(invoice.dueAt)}
            </span>
          </div>
          <div className="stat">
            <span className="label">Total</span>
            <span className="value">{money(invoice.total)}</span>
          </div>
        </div>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Lines</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Gallons</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lines.map((l) => (
                  <tr key={l.id}>
                    <td>{l.description}</td>
                    <td>{gallons(l.gallons, 2)}</td>
                    <td>{money(l.unitPrice)}</td>
                    <td>{money(l.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>QuickBooks CSV handoff</h2>
          <p className="muted" style={{ margin: 0 }}>
            Download a flat CSV suitable for QuickBooks Online invoice import / billable
            expense entry. Full QBO API sync can replace this export later.
          </p>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <a className="btn" href={`/api/billing/${invoice.id}/csv`}>
              Download CSV
            </a>
            <form action={markExportedAction}>
              <input type="hidden" name="invoiceId" value={invoice.id} />
              <button className="btn btn-secondary" type="submit">
                Mark exported
              </button>
            </form>
            <Link className="btn btn-secondary" href="/billing">
              Back
            </Link>
          </div>
          {invoice.exportedAt ? (
            <p className="success">
              Exported {shortDate(invoice.exportedAt)} ({invoice.exportFormat})
            </p>
          ) : null}
        </section>
      </div>
    </AppShell>
  );
}
