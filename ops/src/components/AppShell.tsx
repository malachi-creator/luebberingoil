import { AppChrome } from "@/components/AppChrome";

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
  const links = [
    ...officeLinks,
    ...(user.role === "DRIVER" || user.role === "ADMIN"
      ? [{ href: "/driver", label: "Driver app" }]
      : []),
  ];

  return (
    <AppChrome
      user={user}
      links={links}
      title={title}
      subtitle={subtitle}
      actions={actions}
    >
      {children}
    </AppChrome>
  );
}
