"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutGrid, FileText, LogOut, Menu, X } from "lucide-react";
import { logout } from "@/app/actions/session";
import Logo from "@/components/Logo";
import { navItemClass } from "@/components/ds";
import { Spinner } from "@/components/Spinner";

/** Mesma organização do sistema anterior: barra lateral (gaveta no celular),
 * Dashboard, Automações e Formulários, e Sair no rodapé. Só o visual mudou. */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);
  // Resposta imediata ao toque: marca o destino como "carregando" até a rota trocar.
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  useEffect(() => setPendingHref(null), [pathname]);
  const go = (href: string, e: React.MouseEvent) => {
    closeMobile();
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const current = href === "/" ? pathname === "/" : pathname.startsWith(href);
    if (!current) setPendingHref(href);
  };

  const links = [
    { href: "/", label: "Dashboard", icon: <BarChart3 size={20} strokeWidth={1.5} />, active: pathname === "/" },
    { href: "/automations", label: "Automações", icon: <LayoutGrid size={20} strokeWidth={1.5} />, active: pathname.startsWith("/automations") },
    { href: "/funnels", label: "Formulários", icon: <FileText size={20} strokeWidth={1.5} />, active: pathname.startsWith("/funnels") },
  ];

  return (
    <div className="min-h-screen md:flex">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background px-4 py-3 md:hidden">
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
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col overflow-y-auto border-r border-border bg-background px-4 py-6 transition-transform duration-200 ease-in-out md:sticky md:inset-auto md:top-0 md:h-dvh md:w-64 md:self-start md:translate-x-0 ${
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
              <Link key={l.href} href={l.href} onClick={(e) => go(l.href, e)} aria-current={l.active ? "page" : undefined} aria-busy={pendingHref === l.href} className={navItemClass(pendingHref ? pendingHref === l.href : l.active)}>
                {pendingHref === l.href ? <Spinner size={20} /> : l.icon}
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <form action={logout} className="mt-4 border-t border-border pt-4">
          <button type="submit" className={navItemClass() + " w-full"}>
            <LogOut size={20} strokeWidth={1.5} />
            Sair
          </button>
        </form>

        <p className="mt-auto px-2 pt-8 text-xs font-light text-foreground/40" title="Versão publicada">
          v{process.env.NEXT_PUBLIC_APP_VERSION}
          {process.env.NEXT_PUBLIC_APP_COMMIT ? ` · ${process.env.NEXT_PUBLIC_APP_COMMIT}` : ""}
        </p>
      </aside>

      <main className={`min-w-0 flex-1 transition-opacity duration-150 ${pendingHref ? "opacity-60" : ""}`} aria-busy={pendingHref !== null}>
        {pendingHref && <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-brand/20"><div className="h-full w-1/3 animate-[slide_1s_ease-in-out_infinite] bg-brand" /></div>}
        <div className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6 md:px-8 md:pb-40 md:pt-10">{children}</div>
      </main>
    </div>
  );
}
