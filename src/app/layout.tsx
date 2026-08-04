import type { Metadata } from "next";
import "./globals.css";
import { PortalProvider } from "@/context/PortalContext";
import { DemoKeyOverlay } from "@/components/portal/DemoKeyOverlay";

export const metadata: Metadata = {
  title:
    "National Scholarship Demo Portal — Academic Prototype | Ministry of Education",
  description:
    "An academic demonstration of an NSP-style student scholarship portal. This is a fictional academic prototype — not an official Government of India website.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <PortalProvider>
          {children}
          <DemoKeyOverlay />
        </PortalProvider>
      </body>
    </html>
  );
}
