import { NextRequest, NextResponse } from "next/server";
import { refreshLongLivedToken } from "@/lib/instagram";
import { supabaseAdmin } from "@/lib/supabase";

/** Roda 1x por semana via pg_cron: o token longo dura 60 dias e precisa ser renovado antes disso. */
export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (secret !== process.env.CRON_SECRET) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const supabase = supabaseAdmin();
  const { data: config } = await supabase
    .from("config")
    .select("access_token")
    .eq("id", true)
    .maybeSingle();

  if (!config?.access_token) {
    return NextResponse.json({ ok: false, reason: "sem token" });
  }

  const refreshed = await refreshLongLivedToken(config.access_token);
  const expiresAt = new Date(
    Date.now() + refreshed.expires_in * 1000,
  ).toISOString();

  await supabase
    .from("config")
    .update({
      access_token: refreshed.access_token,
      token_expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    })
    .eq("id", true);

  return NextResponse.json({ ok: true });
}
