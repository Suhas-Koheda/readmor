import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReadMor — Crowdsourced Indian Language Reader Dictionary",
  description:
    "Look up words from Indian books with a warm editorial reader dictionary powered by DB-first caching and Sarvam AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-paper-50 font-sans text-ink-900 dark:bg-[#161311] dark:text-paper-100">
        {children}
      </body>
    </html>
  );
}
