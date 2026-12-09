import { createAutomation } from "@/app/actions/automations";
import { listMedia } from "@/app/actions/config";
import AppShell from "@/components/AppShell";
import AutomationForm from "@/components/AutomationForm";

export default async function NewAutomationPage() {
  const media = await listMedia();

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-5xl font-light leading-[1.05] tracking-tight">Nova automação</h1>
        <p className="mt-2 text-base font-light text-foreground/60">
          Configure o gatilho, a palavra-chave e as mensagens que serão enviadas.
        </p>
      </header>
      <div className="max-w-2xl">
        <AutomationForm media={media} action={createAutomation} />
      </div>
    </AppShell>
  );
}
