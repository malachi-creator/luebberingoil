import Image from "next/image";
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
        <div style={{ textAlign: "center" }}>
          <Image
            className="login-logo"
            src="/logo-full.png"
            alt="Luebbering Oil Company"
            width={320}
            height={150}
            priority
          />
          <h1
            style={{
              fontFamily: "var(--font-display)",
              textTransform: "uppercase",
              fontSize: "1.5rem",
              marginTop: "0.25rem",
            }}
          >
            Wholesale Ops
          </h1>
          <p className="muted" style={{ marginTop: "0.4rem" }}>
            Dispatch, inventory, pricing, and driver tickets for LOC.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
