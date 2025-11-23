"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  LayoutDashboard,
  Layers,
  ListChecks,
  Notebook,
  Archive,
  CheckCircle,
  Sun,
  Moon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/stores/settings";

const navItems: {
  href: "/" | "/areas" | "/tasks" | "/habits" | "/notes" | "/archive";
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/areas", label: "Areas", icon: Layers },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/habits", label: "Habits", icon: CheckCircle },
  { href: "/notes", label: "Notes", icon: Notebook },
  { href: "/archive", label: "Archive", icon: Archive }
];

export const AppShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const theme = useSettingsStore((state) => state.theme);
  const toggleTheme = useSettingsStore((state) => state.toggleTheme);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.body;
    if (root.dataset.theme !== theme) {
      root.dataset.theme = theme;
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
              atlas
            </p>
            <p className="text-lg font-semibold">Second Brain</p>
          </div>
          <div className="flex items-center gap-3">
            <nav className="flex items-center gap-1 rounded-full border border-border/80 bg-card/70 px-2 py-1 shadow-sm">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isRoot = item.href === "/";
                const isActive = isRoot
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:text-foreground",
                      isActive && "bg-primary/10 text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={toggleTheme}
            >
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
};

export default AppShell;
