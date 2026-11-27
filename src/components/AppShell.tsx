"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/session";
import { FunnelIcon } from "@/components/icons";

const activeClass = "flex items-center gap-2 rounded-lg bg-brand/10 px-3 py-2 text-sm font-medium text-brand";
const inactiveClass =
  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-brand/5 hover:text-foreground";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isDashboard = pathname === "/";
  const isAutomations = pathname.startsWith("/automations");
  const isFunnels = pathname.startsWith("/funnels");

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-surface px-4 py-3 md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-foreground/70 hover:bg-foreground/5"
        >
          <MenuIcon />
        </button>
        <Image src="/logo-29.png" alt="29" width={28} height={28} className="h-7 w-7 shrink-0 rounded-lg object-cover" />
        <span className="text-base font-bold tracking-tight">ManyChat da 29</span>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col justify-between overflow-y-auto border-r border-border bg-surface px-4 py-6 transition-transform duration-200 ease-in-out md:static md:w-64 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-2 flex items-center justify-between px-2">
            <Link href="/" onClick={closeMobile} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm shadow-brand/30">
                <Image src="/logo-29.png" alt="29" width={36} height={36} className="h-full w-full object-cover" priority />
              </span>
              <span className="text-lg font-bold tracking-tight">ManyChat da 29</span>
            </Link>
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Fechar menu"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-foreground/50 hover:bg-foreground/5 md:hidden"
            >
              <CloseIcon />
            </button>
          </div>
          <p className="mb-8 px-2 text-xs leading-snug text-foreground/50">
            Automação de comentários e DMs do Instagram, formulários de qualificação com chat e
            dashboard de métricas — tudo em um só painel.
          </p>

          <nav className="flex flex-col gap-1">
            <Link href="/" onClick={closeMobile} className={isDashboard ? activeClass : inactiveClass}>
              <ChartIcon />
              Dashboard
            </Link>
            <Link href="/automations" onClick={closeMobile} className={isAutomations ? activeClass : inactiveClass}>
              <SquaresIcon />
              Automações
            </Link>
            <Link href="/funnels" onClick={closeMobile} className={isFunnels ? activeClass : inactiveClass}>
              <FunnelIcon />
              Formulários
            </Link>
          </nav>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground/50 transition-colors hover:bg-brand/5 hover:text-foreground"
          >
            <LogoutIcon />
            Sair
          </button>
        </form>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:px-8 md:py-10">{children}</div>
      </main>
    </div>
  );
}

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19V10M12 19V5M20 19v-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SquaresIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
