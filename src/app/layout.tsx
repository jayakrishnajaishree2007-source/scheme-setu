import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ApplicationProvider } from "@/context/ApplicationContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Scheme Setu AI — AI Scholarship Application Agent",
  description:
    "Prepare National Scholarship Portal (NSP) scholarship applications through a conversational AI experience — profile collection, document verification, and guided mock submission.",
  keywords: [
    "Scheme Setu AI",
    "Scholarship Agent",
    "NSP Preparation",
    "Conversational AI",
    "Document Verification",
    "Scholarship Eligibility",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className={`${inter.className} bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased selection:bg-blue-500/20`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ApplicationProvider>{children}</ApplicationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
