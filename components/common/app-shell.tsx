"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, User } from "lucide-react";
import { useState } from "react";
import { cn } from "../../lib/utils";
import { ProfileDialog } from "../profile/profile-dialog";

const NAV_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/exercise", label: "Exercise" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="relative min-h-screen">
      <header className="sticky top-0 z-40 bg-transparent">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation"
              onClick={() => setNavOpen((prev) => !prev)}
              className="rounded-full border border-white/10 bg-white/5 p-2 transition hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-lg font-semibold tracking-tight">AuraHealth</span>
          </div>
          <nav className="hidden items-center gap-6 rounded-full border border-white/10 bg-white/5 px-6 py-2 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition",
                  pathname === link.href ? "text-white" : "text-slate-400 hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <button
            onClick={() => setProfileOpen(true)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/20"
          >
            <User className="h-4 w-4" />
            Profile
          </button>
        </div>
        {navOpen && (
          <nav className="mx-auto mb-6 flex max-w-6xl flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 md:hidden">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setNavOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-medium transition",
                  pathname === link.href ? "bg-primary/20 text-white" : "text-slate-200 hover:bg-white/10"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-24">
        {children}
      </main>
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
