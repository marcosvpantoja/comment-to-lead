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
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white px-6 text-center">
        <h1 className="text-2xl font-semibold text-[hsl(0,0%,4%)]">Formulário não encontrado</h1>
        <p className="text-[hsl(0,0%,33%)]">Este link não existe ou foi desativado.</p>
      </main>
    );
  }

  return <FunnelChat funnel={funnel} contactId={ref ?? null} />;
}
