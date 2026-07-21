import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.luebberingoilcompany.com"),
  title: {
    default: "Luebbering Oil Company | Fuel & Lubricants Mid-Missouri",
    template: "%s | Luebbering Oil Company",
  },
  description:
    "Family-owned fuel distributor in Hartsburg, MO since 1973. Gasoline, diesel, lubricants, DEF, and Sunoco race fuels for commercial and residential customers.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Luebbering Oil Company",
    description:
      "Delivering gas, diesel, and oil across Mid-Missouri since 1973.",
    url: "https://www.luebberingoilcompany.com",
    siteName: "Luebbering Oil Company",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
