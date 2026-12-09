import { getFunnelBySlug } from "@/app/actions/funnels";
import FunnelChat from "@/components/FunnelChat";

export const dynamic = "force-dynamic";

export default async function PublicFunnelPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { slug } = await params;
  const { ref } = await searchParams;
  const funnel = await getFunnelBySlug(slug);

  if (!funnel) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-4xl font-light tracking-tight">Formulário não encontrado</h1>
        <p className="text-base font-light text-foreground/60">Este link não existe ou foi desativado.</p>
      </main>
    );
  }

  return <FunnelChat funnel={funnel} contactId={ref ?? null} />;
}
