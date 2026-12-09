import AppShell from "@/components/AppShell";

/** O menu lateral fica no layout: ao navegar, só o conteúdo troca e o loading.tsx aparece na hora. */
export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
