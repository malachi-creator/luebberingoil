"use client";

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
        <h1 style={{ margin: 0 }}>Ops couldn’t load</h1>
        <p className="muted" style={{ margin: 0 }}>
          {missingDb
            ? "This usually means Postgres isn’t configured for the Vercel project."
            : "A server error occurred while loading the app."}
        </p>
        <pre
          style={{
            whiteSpace: "pre-wrap",
            fontSize: "0.85rem",
            background: "#f3f3ef",
            padding: "0.75rem",
            borderRadius: 8,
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
