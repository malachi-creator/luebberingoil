"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions";
import { NavLinks } from "@/components/NavLinks";

type LinkItem = { href: string; label: string };

export function AppChrome({
  user,
  links,
  title,
  subtitle,
  actions,
  children,
}: {
  user: { name: string; role: string; email: string };
  links: LinkItem[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);

  return (
    <div className="app-shell">
      <header className="mobile-bar no-print">
        <button
          type="button"
          className="hamburger"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
        <Link href="/" className="mobile-brand">
          <Image src="/logo-loc.png" alt="" width={36} height={34} />
          <span>
            Luebbering Oil
            <small>Ops</small>
          </span>
        </Link>
        <Link className="btn btn-outline mobile-alert-btn" href="/alerts">
          Alerts
        </Link>
      </header>

      {open ? (
        <button
          type="button"
          className="nav-backdrop no-print"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <div className="brand-lockup desktop-only">
          <Image src="/logo-loc.png" alt="Luebbering Oil" width={56} height={52} priority />
          <div className="brand-text">
            Luebbering Oil
            <small>Wholesale Ops</small>
          </div>
        </div>
        <div className="sidebar-mobile-head mobile-only">
          <strong>Menu</strong>
          <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <NavLinks links={links} />
        <div className="sidebar-foot">
          <div className="user-chip">
            <strong>{user.name}</strong>
            <span>
              {user.role} · {user.email}
            </span>
          </div>
          <form action={logoutAction}>
            <button className="btn btn-ghost btn-lg" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div className="topbar-copy">
            <h1>{title}</h1>
            {subtitle ? <p className="subtitle">{subtitle}</p> : null}
          </div>
          <div className="topbar-actions no-print">
            {actions}
            <Link className="btn btn-outline desktop-alerts" href="/alerts">
              Alerts
            </Link>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
