"use client";

import { useEffect, useMemo, useState } from "react";
import { completeTicketAction, syncOfflineTicketAction } from "@/app/actions";

type Line = {
  id: string;
  plannedGallons: number;
  product: { name: string };
  tank: { name: string; site: { name: string; accessNotes: string | null } } | null;
};

type Ticket = {
  id: string;
  ticketNumber: string;
  status: string;
  order: { customer: { name: string }; notes: string | null };
  lines: Line[];
};

const QUEUE_KEY = "loc_ops_offline_queue";

export function DriverTicketForm({ ticket }: { ticket: Ticket }) {
  const [online, setOnline] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const defaults = useMemo(
    () => Object.fromEntries(ticket.lines.map((l) => [l.id, String(l.plannedGallons)])),
    [ticket.lines],
  );
  const [gallons, setGallons] = useState<Record<string, string>>(defaults);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  useEffect(() => {
    async function flush() {
      if (!navigator.onLine) return;
      const raw = localStorage.getItem(QUEUE_KEY);
      if (!raw) return;
      const queue = JSON.parse(raw) as Array<{
        ticketId: string;
        lines: Array<{ lineId: string; actualGallons: number }>;
        signatureName?: string;
        notes?: string;
        offlineId: string;
      }>;
      const remaining = [];
      for (const item of queue) {
        try {
          await syncOfflineTicketAction(item);
        } catch {
          remaining.push(item);
        }
      }
      localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
      if (queue.length && remaining.length < queue.length) {
        setMessage("Offline tickets synced.");
        window.location.reload();
      }
    }
    flush();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, []);

  if (ticket.status === "COMPLETED") {
    return <p className="success">Ticket completed.</p>;
  }

  return (
    <form
      className="form"
      action={async (fd) => {
        setMessage(null);
        if (!navigator.onLine) {
          const offlineId = `offline-${Date.now()}`;
          const payload = {
            ticketId: ticket.id,
            lines: ticket.lines.map((l) => ({
              lineId: l.id,
              actualGallons: Number(gallons[l.id] || l.plannedGallons),
            })),
            signatureName: String(fd.get("signatureName") || ""),
            notes: String(fd.get("notes") || ""),
            offlineId,
          };
          const raw = localStorage.getItem(QUEUE_KEY);
          const queue = raw ? JSON.parse(raw) : [];
          queue.push(payload);
          localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
          setMessage("Saved offline. Will sync when back online.");
          return;
        }
        await completeTicketAction(fd);
      }}
    >
      <input type="hidden" name="ticketId" value={ticket.id} />
      <div>
        <strong>{ticket.ticketNumber}</strong>
        <div>{ticket.order.customer.name}</div>
        {ticket.order.notes ? <div className="muted">{ticket.order.notes}</div> : null}
        <div style={{ marginTop: "0.35rem" }}>
          <span className={`badge ${online ? "ok" : "warn"}`}>
            {online ? "Online" : "Offline mode"}
          </span>
        </div>
      </div>

      {ticket.lines.map((line) => (
        <div key={line.id} className="form-row">
          <label>
            {line.product.name}
            {line.tank
              ? ` → ${line.tank.site.name} / ${line.tank.name}`
              : ""}{" "}
            (planned {line.plannedGallons})
          </label>
          {line.tank?.site.accessNotes ? (
            <div className="muted" style={{ fontSize: "0.85rem" }}>
              {line.tank.site.accessNotes}
            </div>
          ) : null}
          <input
            name={`gallons_${line.id}`}
            type="number"
            step="0.1"
            required
            value={gallons[line.id] ?? ""}
            onChange={(e) => setGallons((g) => ({ ...g, [line.id]: e.target.value }))}
          />
        </div>
      ))}

      <div className="form-row">
        <label>Customer signature name</label>
        <input name="signatureName" placeholder="Print name" />
      </div>
      <div className="form-row">
        <label>Photo / POD note</label>
        <input name="photoNote" placeholder="Meter photo ref, etc." />
      </div>
      <div className="form-row">
        <label>Notes</label>
        <textarea name="notes" rows={2} />
      </div>
      {message ? <p className="success">{message}</p> : null}
      <button className="btn" type="submit">
        Complete delivery
      </button>
    </form>
  );
}
