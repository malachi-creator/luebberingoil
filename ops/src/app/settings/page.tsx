import { AppShell } from "@/components/AppShell";
import { ChangePasswordForm } from "@/components/ChangePasswordForm";
import { requireUser } from "@/lib/auth";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <AppShell user={user} title="Settings" subtitle="Account details and password.">
      <div className="stack" style={{ maxWidth: 520 }}>
        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Your account</h2>
          <div>
            <div>
              <strong>{user.name}</strong>
            </div>
            <div className="muted">{user.email}</div>
            <div style={{ marginTop: "0.5rem" }}>
              <span className="badge">{user.role}</span>
            </div>
          </div>
        </section>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Change password</h2>
          <p className="muted" style={{ margin: 0 }}>
            New password must be at least 8 characters.
          </p>
          <ChangePasswordForm />
        </section>
      </div>
    </AppShell>
  );
}
