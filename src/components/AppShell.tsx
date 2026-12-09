"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutGrid, FileText, LogOut, Menu, X } from "lucide-react";
import { logout } from "@/app/actions/session";
import Logo from "@/components/Logo";
import { navItemClass } from "@/components/ds";

/** Mesma organização do sistema anterior: barra lateral (gaveta no celular),
 * Dashboard, Automações e Formulários, e Sair no rodapé. Só o visual mudou. */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  const links = [
    { href: "/", label: "Dashboard", icon: <BarChart3 size={20} strokeWidth={1.5} />, active: pathname === "/" },
    { href: "/automations", label: "Automações", icon: <LayoutGrid size={20} strokeWidth={1.5} />, active: pathname.startsWith("/automations") },
    { href: "/funnels", label: "Formulários", icon: <FileText size={20} strokeWidth={1.5} />, active: pathname.startsWith("/funnels") },
  ];

  return (
    <div className="flex h-dvh flex-col overflow-hidden md:flex-row">
      <header className="z-20 shrink-0 flex items-center gap-3 border-b border-border bg-background px-4 py-3 md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-field"
        >
          <Menu size={20} strokeWidth={1.5} />
        </button>
        <Logo size={28} />
      </header>

      {mobileOpen && <div className="fixed inset-0 z-30 bg-ink/40 md:hidden" onClick={closeMobile} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col justify-between overflow-y-auto border-r border-border bg-background px-4 py-6 transition-transform duration-200 ease-in-out md:static md:inset-auto md:h-full md:w-64 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-3 flex items-center justify-between px-2">
            <Logo size={32} />
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Fechar menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-field md:hidden"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>
          <p className="mb-8 px-2 text-sm font-light leading-snug text-foreground/50">
            Do comentário no Instagram ao lead qualificado.
          </p>

          <nav className="flex flex-col gap-1" aria-label="Principal">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={closeMobile} aria-current={l.active ? "page" : undefined} className={navItemClass(l.active)}>
                {l.icon}
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <form action={logout}>
          <button type="submit" className={navItemClass() + " w-full"}>
            <LogOut size={20} strokeWidth={1.5} />
            Sair
          </button>
        </form>
      </aside>

      <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6 md:px-8 md:pb-40 md:pt-10">{children}</div>
      </main>
    </div>
  );
}
