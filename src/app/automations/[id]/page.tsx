import { notFound } from "next/navigation";
import { getAutomation, updateAutomation } from "@/app/actions/automations";
import { listMedia } from "@/app/actions/config";
import AppShell from "@/components/AppShell";
import AutomationForm from "@/components/AutomationForm";

export default async function EditAutomationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [automation, media] = await Promise.all([
    getAutomation(id),
    listMedia(),
  ]);

  if (!automation) notFound();

  const action = updateAutomation.bind(null, id);

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Editar automação</h1>
        <p className="mt-1 text-sm text-foreground/60">{automation.name}</p>
      </header>
      <div className="max-w-2xl">
        <AutomationForm automation={automation} media={media} action={action} />
      </div>
    </AppShell>
  );
}
