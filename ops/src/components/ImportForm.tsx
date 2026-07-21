"use client";

import { useState } from "react";

type ImportResult = { error?: string; imported?: number };

export function ImportForm({
  title,
  description,
  columns,
  sample,
  action,
  acceptLabel = "Choose CSV file",
}: {
  title: string;
  description: string;
  columns: string;
  sample: string;
  action: (formData: FormData) => Promise<ImportResult>;
  acceptLabel?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <section className="panel stack">
      <div>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <p className="muted" style={{ margin: "0.35rem 0 0" }}>
          {description}
        </p>
      </div>

      <p className="help-tip" style={{ margin: 0 }}>
        Columns: <code>{columns}</code>
      </p>

      <div className="empty" style={{ textAlign: "left" }}>
        <div className="muted" style={{ marginBottom: "0.5rem", fontSize: "0.85rem" }}>
          Example rows
        </div>
        <pre
          style={{
            margin: 0,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            fontSize: "0.82rem",
            color: "var(--text)",
          }}
        >
          {sample}
        </pre>
      </div>

      <form
        className="form"
        action={async (fd) => {
          setPending(true);
          setError(null);
          setMessage(null);
          const result = await action(fd);
          if (result.error) {
            setError(result.error);
          } else {
            setMessage(`Imported ${result.imported ?? 0} row${result.imported === 1 ? "" : "s"}.`);
          }
          setPending(false);
        }}
      >
        <div className="form-row">
          <label htmlFor={`file-${title}`}>{acceptLabel}</label>
          <input id={`file-${title}`} name="file" type="file" accept=".csv,text/csv" required />
        </div>
        {error ? <p className="error">{error}</p> : null}
        {message ? <p className="success">{message}</p> : null}
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "Importing…" : "Upload CSV"}
        </button>
      </form>
    </section>
  );
}
