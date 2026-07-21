import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) {
    redirect(user.role === "DRIVER" ? "/driver" : "/");
  }

  return (
    <div className="login-page">
      <div className="panel login-card stack">
        <div>
          <div className="brand" style={{ color: "var(--blue)" }}>
            Luebbering Oil
            <small style={{ color: "var(--muted)" }}>Wholesale Ops Platform</small>
          </div>
          <p className="muted" style={{ marginTop: "0.75rem" }}>
            Office dispatch, inventory, pricing, and driver delivery tickets.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
