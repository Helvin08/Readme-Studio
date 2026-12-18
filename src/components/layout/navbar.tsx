"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sparkles, LayoutGrid, FolderKanban, PenTool, Wrench, Bot } from "lucide-react";
import { Logo } from "./logo";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/store/editor-store";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const hydrate = useEditorStore((s) => s.hydrate);
  const projects = useEditorStore((s) => s.projects);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const activeId = projects[0]?.id || "starter-profile";

  const navItems = [
    { href: "/templates", label: "Templates", icon: LayoutGrid },
    { href: `/editor/${activeId}`, label: "Editor", icon: PenTool, matchPrefix: "/editor" },
    { href: "/icons", label: "Icons", icon: Wrench },
    { href: "/ai", label: "README AI", icon: Bot },
    { href: "/dashboard", label: "Dashboard", icon: FolderKanban },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#171717] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus:outline-none">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.matchPrefix
              ? pathname.startsWith(item.matchPrefix)
              : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all border-2",
                  active
                    ? "bg-[#FFD66B] border-[#171717] text-[#171717] shadow-[2px_2px_0_#171717]"
                    : "border-transparent text-[#4A4A4A] hover:text-[#171717] hover:bg-[#FFF4D9]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link href="/templates">
            <Button variant="secondary" size="sm">
              Explore Templates
            </Button>
          </Link>
          <Link href={`/editor/${activeId}`}>
            <Button size="sm">
              <Sparkles className="h-3.5 w-3.5" />
              Start Creating
            </Button>
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
              >
                <Icon className="h-4 w-4 text-[var(--accent)]" />
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 flex flex-col gap-2">
            <Link href={`/editor/${activeId}`} onClick={() => setMobileOpen(false)}>
              <Button className="w-full">Start Creating</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
