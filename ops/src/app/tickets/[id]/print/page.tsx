import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, money } from "@/lib/format";
import { PrintButton } from "@/components/PrintButton";

export default async function TicketPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser(["OFFICE", "ADMIN", "DRIVER"]);
  const { id } = await params;

  const ticket = await prisma.deliveryTicket.findUnique({
    where: { id },
    include: {
      lines: {
        include: {
          product: true,
          tank: { include: { site: true } },
        },
      },
      order: { include: { customer: true } },
      driverUser: true,
      truck: true,
    },
  });

  if (!ticket) notFound();

  const total = ticket.lines.reduce((sum, line) => {
    if (line.lineTotal) return sum + line.lineTotal;
    const qty = line.actualGallons ?? line.plannedGallons;
    return sum + qty * line.unitPrice + (line.deliveryFee || 0);
  }, 0);

  const siteTank = ticket.lines
    .map((l) =>
      l.tank ? `${l.tank.site.name} / ${l.tank.name}` : null,
    )
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="print-ticket">
      <div className="no-print" style={{ marginBottom: "1rem", display: "flex", gap: "0.5rem" }}>
        <PrintButton />
      </div>

      <header className="print-header">
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
          <Image
            src="/logo-full.png"
            alt="Luebbering Oil Company"
            width={160}
            height={75}
            priority
          />
          <div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.35rem",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.03em",
                color: "var(--blue-900)",
              }}
            >
              Luebbering Oil Company
            </div>
            <div className="muted" style={{ fontSize: "0.9rem" }}>
              Delivery ticket
            </div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "1.25rem",
              fontWeight: 700,
            }}
          >
            {ticket.ticketNumber}
          </div>
          <div className="muted">{ticket.status}</div>
        </div>
      </header>

      <section className="stack" style={{ gap: "0.65rem", marginBottom: "1.25rem" }}>
        <div>
          <strong>Customer</strong>
          <div>{ticket.order.customer.name}</div>
          {ticket.order.customer.accountCode ? (
            <div className="muted">Account {ticket.order.customer.accountCode}</div>
          ) : null}
        </div>
        {siteTank ? (
          <div>
            <strong>Site / tank</strong>
            <div>{siteTank}</div>
          </div>
        ) : null}
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
          {ticket.driverUser ? (
            <div>
              <strong>Driver</strong>
              <div>{ticket.driverUser.name}</div>
            </div>
          ) : null}
          {ticket.truck ? (
            <div>
              <strong>Truck</strong>
              <div>
                {ticket.truck.unitNumber}
                {ticket.truck.name ? ` — ${ticket.truck.name}` : ""}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Site / tank</th>
            <th>Planned</th>
            <th>Actual</th>
            <th>Unit price</th>
            <th>Line total</th>
          </tr>
        </thead>
        <tbody>
          {ticket.lines.map((line) => {
            const qty = line.actualGallons ?? line.plannedGallons;
            const lineTotal =
              line.lineTotal || qty * line.unitPrice + (line.deliveryFee || 0);
            return (
              <tr key={line.id}>
                <td>{line.product.name}</td>
                <td>
                  {line.tank
                    ? `${line.tank.site.name} / ${line.tank.name}`
                    : "—"}
                </td>
                <td>{gallons(line.plannedGallons, 1)}</td>
                <td>{gallons(line.actualGallons, 1)}</td>
                <td>{money(line.unitPrice)}</td>
                <td>{money(lineTotal)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "0.75rem",
          fontFamily: "var(--font-heading)",
          fontWeight: 700,
          fontSize: "1.1rem",
        }}
      >
        Total: {money(total)}
      </div>

      <section
        className="stack"
        style={{ gap: "0.5rem", marginTop: "1.5rem", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}
      >
        <div>
          <strong>Signature</strong>
          <div>{ticket.signatureName || "—"}</div>
        </div>
        {ticket.notes ? (
          <div>
            <strong>Notes</strong>
            <div>{ticket.notes}</div>
          </div>
        ) : null}
        {ticket.photoNote ? (
          <div>
            <strong>Photo / POD</strong>
            <div style={{ wordBreak: "break-all", fontSize: "0.85rem" }}>
              {ticket.photoNote.startsWith("data:")
                ? "Photo attached"
                : ticket.photoNote}
            </div>
          </div>
        ) : null}
        <div>
          <strong>Completed</strong>
          <div>
            {ticket.completedAt
              ? ticket.completedAt.toLocaleString()
              : "—"}
          </div>
        </div>
      </section>
    </div>
  );
}
