import { notFound } from "next/navigation";
import { getFunnel, getFunnelLeads, updateFunnel } from "@/app/actions/funnels";
import AppShell from "@/components/AppShell";
import FunnelForm from "@/components/FunnelForm";
import CopyLinkButton from "@/components/CopyLinkButton";
import { Section } from "@/components/form-ui";

export default async function EditFunnelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [funnel, leads] = await Promise.all([getFunnel(id), getFunnelLeads(id)]);

  if (!funnel) notFound();

  const action = updateFunnel.bind(null, id);

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Editar formulário</h1>
        <p className="mt-1 text-sm text-foreground/60">{funnel.name}</p>
      </header>

      <div className="max-w-2xl">
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-border bg-surface p-4 shadow-sm">
          <code className="min-w-0 flex-1 truncate rounded-md bg-foreground/[0.04] px-3 py-2 text-xs text-foreground/70">
            /f/{funnel.slug}
          </code>
          <CopyLinkButton slug={funnel.slug} />
        </div>

        <FunnelForm funnel={funnel} action={action} />
      </div>

      <div className="mt-5">
        <Section title="Leads" description={`${leads.length} lead(s) capturado(s) por esse formulário.`}>
          {leads.length === 0 ? (
            <p className="text-sm text-foreground/50">Nenhum lead ainda.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-foreground/[0.04] text-xs uppercase text-foreground/50">
                  <tr>
                    <th className="px-3 py-2">Nome</th>
                    <th className="px-3 py-2">Empresa</th>
                    <th className="px-3 py-2">Faturamento</th>
                    <th className="px-3 py-2">E-mail</th>
                    <th className="px-3 py-2">IA</th>
                    <th className="px-3 py-2">WhatsApp</th>
                    <th className="px-3 py-2">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((l) => (
                    <tr key={l.id} className="border-t border-border">
                      <td className="px-3 py-2">{l.nome}</td>
                      <td className="px-3 py-2">{l.empresa}</td>
                      <td className="px-3 py-2">{l.faturamento}</td>
                      <td className="px-3 py-2">{l.email}</td>
                      <td className="px-3 py-2">{l.ia}</td>
                      <td className="px-3 py-2">{l.whatsapp}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {new Date(l.created_at).toLocaleString("pt-BR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>
      </div>
    </AppShell>
  );
}
