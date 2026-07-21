"use client";

import { useState } from "react";
import { createOrdersFromLowTanksAction } from "@/app/actions";

export function CreateLowTankOrdersForm({ disabled }: { disabled?: boolean }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      action={async () => {
        setPending(true);
        setMessage(null);
        const result = await createOrdersFromLowTanksAction();
        setMessage(
          result.created === 0
            ? "No new orders created (existing open orders may already cover these tanks)."
            : `Created ${result.created} order${result.created === 1 ? "" : "s"} from low tanks.`,
        );
        setPending(false);
      }}
    >
      <button className="btn" type="submit" disabled={disabled || pending}>
        {pending ? "Creating…" : "Create orders for all low tanks"}
      </button>
      {message ? (
        <p className="success" style={{ margin: "0.5rem 0 0" }}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
