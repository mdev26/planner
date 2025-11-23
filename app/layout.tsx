import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import AppShell from "@/components/layout/app-shell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
});

export const metadata: Metadata = {
  title: "Atlas - Second Brain",
  description:
    "Atlas is a local-first second brain for areas, tasks, habits, and notes."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body data-theme="light" className={cn("bg-background font-sans", inter.variable)}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
