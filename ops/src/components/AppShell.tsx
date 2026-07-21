import Link from "next/link";
import { logoutAction } from "@/app/actions";

const officeLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/customers", label: "Customers" },
  { href: "/pricing", label: "Price catalog" },
  { href: "/inventory", label: "Inventory" },
  { href: "/orders", label: "Orders" },
  { href: "/dispatch", label: "Dispatch" },
  { href: "/billing", label: "Billing" },
  { href: "/trucks", label: "Trucks" },
];

export function AppShell({
  user,
  title,
  children,
}: {
  user: { name: string; role: string; email: string };
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          Luebbering Oil
          <small>Wholesale Ops</small>
        </div>
        <nav className="nav">
          {officeLinks.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          {user.role === "DRIVER" || user.role === "ADMIN" ? (
            <Link href="/driver">Driver app</Link>
          ) : null}
        </nav>
        <div style={{ marginTop: "auto" }}>
          <div className="muted" style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.85rem" }}>
            {user.name}
            <br />
            {user.role}
          </div>
          <form action={logoutAction} style={{ marginTop: "0.75rem" }}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="main">
        <div className="topbar">
          <h1>{title}</h1>
        </div>
        {children}
      </main>
    </div>
  );
}
