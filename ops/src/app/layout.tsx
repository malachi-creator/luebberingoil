import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LOC Wholesale Ops",
  description: "Luebbering Oil Company wholesale fuel operations platform",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "LOC Driver",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
