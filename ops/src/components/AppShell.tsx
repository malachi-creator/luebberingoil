import Image from "next/image";
import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { NavLinks } from "@/components/NavLinks";

const officeLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/alerts", label: "Low-tank alerts" },
  { href: "/customers", label: "Customers" },
  { href: "/import", label: "CSV import" },
  { href: "/pricing", label: "Price catalog" },
  { href: "/inventory", label: "Inventory" },
  { href: "/orders", label: "Orders" },
  { href: "/dispatch", label: "Dispatch" },
  { href: "/billing", label: "Billing" },
  { href: "/trucks", label: "Trucks" },
  { href: "/settings", label: "Settings" },
];

export function AppShell({
  user,
  title,
  subtitle,
  actions,
  children,
}: {
  user: { name: string; role: string; email: string };
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <Image src="/logo-loc.png" alt="Luebbering Oil" width={56} height={52} priority />
          <div className="brand-text">
            Luebbering Oil
            <small>Wholesale Ops</small>
          </div>
        </div>
        <NavLinks
          links={[
            ...officeLinks,
            ...(user.role === "DRIVER" || user.role === "ADMIN"
              ? [{ href: "/driver", label: "Driver app" }]
              : []),
          ]}
        />
        <div style={{ marginTop: "auto" }}>
          <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.88rem", padding: "0 0.35rem" }}>
            <strong style={{ color: "#fff" }}>{user.name}</strong>
            <br />
            {user.role} · {user.email}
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
          <div>
            <h1>{title}</h1>
            {subtitle ? <p className="subtitle">{subtitle}</p> : null}
          </div>
          <div className="no-print" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {actions}
            <Link className="btn btn-outline" href="/alerts">
              Alerts
            </Link>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
