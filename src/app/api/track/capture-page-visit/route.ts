import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

/** Beacon público chamado pela página de captura (site de captura em outro
 * domínio, CAPTURE_SITE_URL) a cada carregamento — alimenta a etapa 3 do funil de conversão
 * no dashboard. Sem autenticação (é só um contador de acesso), com CORS
 * liberado pra aceitar a chamada de outro domínio. */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}) as Record<string, unknown>);
  const path = typeof body?.path === "string" ? body.path.slice(0, 200) : null;
  const referrer = typeof body?.referrer === "string" ? body.referrer.slice(0, 300) : null;

  const supabase = supabaseAdmin();
  const { error } = await supabase.from("capture_page_visits").insert({ path, referrer });
  if (error) console.error("Erro gravando visita da página de captura:", error.message);

  return NextResponse.json({ ok: true }, { headers: CORS_HEADERS });
}
