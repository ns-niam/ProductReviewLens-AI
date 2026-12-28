"use client";

import {
  Activity,
  BarChart3,
  Brain,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useHistory } from "@/lib/history-context";

const navigation = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analyze", label: "Review analyzer", icon: Sparkles },
  { href: "/batch", label: "Batch analyzer", icon: Activity },
  { href: "/insights", label: "Prediction insights", icon: BarChart3 },
  { href: "/model", label: "Model information", icon: Brain },
  { href: "/settings", label: "Settings", icon: Settings },
];

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1" aria-label="Main navigation">
      {navigation.map(({ href, label, icon: Icon }) => {
        const active =
          pathname === href || (href !== "/" && pathname.startsWith(href));

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { storageError } = useHistory();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] border-r border-[var(--border)] bg-[var(--surface)] px-4 py-6 lg:block">
        <Link href="/" className="mb-9 flex items-center gap-3 px-2">
          <span className="rounded-xl bg-indigo-600 p-2 text-white">
            <Sparkles size={20} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-slate-950 dark:text-white">
              ProductReviewLens
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              AI review intelligence
            </span>
          </span>
        </Link>
        <Navigation />
        <div className="absolute bottom-6 left-6 right-6 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Predictions come from the configured backend model. History is saved
          in this browser.
        </div>
      </aside>

      <div className="min-w-0 lg:col-start-2">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200 lg:hidden">
              ProductReviewLens AI
            </span>
            <span className="hidden text-sm text-slate-500 dark:text-slate-400 lg:block">
              Product feedback classification
            </span>
          </div>
          <Link
            href="/settings"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
          >
            Configure
          </Link>
        </header>

        {menuOpen && (
          <div className="fixed inset-x-0 top-16 z-30 border-b border-[var(--border)] bg-[var(--surface)] p-4 shadow-card lg:hidden">
            <Navigation onNavigate={() => setMenuOpen(false)} />
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-7 sm:py-9">
          {storageError && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
            >
              {storageError}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
