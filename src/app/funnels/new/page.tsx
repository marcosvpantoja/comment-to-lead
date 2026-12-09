import { createFunnel } from "@/app/actions/funnels";
import AppShell from "@/components/AppShell";
import FunnelForm from "@/components/FunnelForm";

export default function NewFunnelPage() {
  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-5xl font-light leading-[1.05] tracking-tight">Novo formulário</h1>
        <p className="mt-2 text-base font-light text-foreground/60">
          Configure o link de destino do formulário de qualificação.
        </p>
      </header>
      <div className="max-w-2xl">
        <FunnelForm action={createFunnel} />
      </div>
    </AppShell>
  );
}
