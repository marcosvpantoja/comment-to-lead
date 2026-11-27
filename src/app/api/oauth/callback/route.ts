import { NextRequest, NextResponse } from "next/server";
import {
  exchangeCodeForShortLivedToken,
  exchangeForLongLivedToken,
  getProfile,
  subscribeWebhooks,
} from "@/lib/instagram";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(`${origin}/?erro=oauth_negado`);
  }

  try {
    const short = await exchangeCodeForShortLivedToken(code);
    const long = await exchangeForLongLivedToken(short.access_token);
    const profile = await getProfile(long.access_token);

    const expiresAt = new Date(
      Date.now() + long.expires_in * 1000,
    ).toISOString();

    const supabase = supabaseAdmin();
    await supabase.from("config").upsert({
      id: true,
      ig_user_id: profile.user_id,
      ig_username: profile.username,
      profile_picture_url: profile.profile_picture_url ?? null,
      access_token: long.access_token,
      token_expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    });

    await subscribeWebhooks(profile.user_id, long.access_token);

    return NextResponse.redirect(`${origin}/?conectado=1`);
  } catch (err) {
    console.error("Erro no callback do OAuth:", err);
    return NextResponse.redirect(`${origin}/?erro=falha_conexao`);
  }
}
