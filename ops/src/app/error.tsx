"use client";

import Image from "next/image";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const message = error.message || "Unexpected server error";
  const missingDb = message.includes("DATABASE_URL") || message.includes("Prisma");

  return (
    <div className="login-page">
      <div className="panel login-card stack">
        <div style={{ textAlign: "center" }}>
          <Image
            className="login-logo"
            src="/logo-loc.png"
            alt="Luebbering Oil"
            width={120}
            height={112}
            priority
            style={{ width: 96, height: "auto", marginBottom: "0.5rem" }}
          />
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              textTransform: "uppercase",
              fontSize: "1.5rem",
            }}
          >
            Ops couldn’t load
          </h1>
        </div>
        <p className="muted" style={{ margin: 0 }}>
          {missingDb
            ? "This usually means Postgres isn’t configured for the Vercel project."
            : "A server error occurred while loading the app."}
        </p>
        <pre
          style={{
            whiteSpace: "pre-wrap",
            fontSize: "0.85rem",
            background: "var(--n-50)",
            color: "var(--text)",
            padding: "0.75rem",
            borderRadius: "var(--r-md)",
            border: "1px solid var(--border)",
            overflow: "auto",
          }}
        >
          {message}
          {error.digest ? `\nDigest: ${error.digest}` : ""}
        </pre>
        <ol className="muted" style={{ margin: 0, paddingLeft: "1.2rem" }}>
          <li>Create a free Neon/Supabase/Vercel Postgres database</li>
          <li>
            In Vercel → Project → Settings → Environment Variables, set{" "}
            <code>DATABASE_URL</code>
          </li>
          <li>Redeploy (Build Command should run migrations)</li>
          <li>
            Seed once: <code>npx prisma db seed</code> against that database
          </li>
        </ol>
        <button className="btn" type="button" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
