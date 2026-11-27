import { createFunnel } from "@/app/actions/funnels";
import AppShell from "@/components/AppShell";
import FunnelForm from "@/components/FunnelForm";

export default function NewFunnelPage() {
  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Novo formulário</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Configure o link de destino do formulário de qualificação.
        </p>
      </header>
      <div className="max-w-2xl">
        <FunnelForm action={createFunnel} />
      </div>
    </AppShell>
  );
}
