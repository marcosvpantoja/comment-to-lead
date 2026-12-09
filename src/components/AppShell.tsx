"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutGrid, FileText, LogOut } from "lucide-react";
import { logout } from "@/app/actions/session";
import { NavBar } from "@/components/ds";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 pt-6 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo-29.png" alt="29" width={32} height={32} className="h-8 w-8 rounded-full object-cover" priority />
          <span className="text-base font-normal tracking-tight">comment-to-lead</span>
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-32 pt-8 sm:px-6">{children}</main>

      <NavBar
        items={[
          { href: "/", label: "Painel", icon: <BarChart3 size={22} strokeWidth={1.5} />, active: pathname === "/" },
          { href: "/automations", label: "Automações", icon: <LayoutGrid size={22} strokeWidth={1.5} />, active: pathname.startsWith("/automations") },
          { href: "/funnels", label: "Formulários", icon: <FileText size={22} strokeWidth={1.5} />, active: pathname.startsWith("/funnels") },
          { label: "Sair", icon: <LogOut size={22} strokeWidth={1.5} />, action: logout },
        ]}
      />
    </div>
  );
}
