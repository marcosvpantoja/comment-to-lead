import { NextRequest, NextResponse } from "next/server";
import { after } from "next/server";
import { verifyMetaSignature } from "@/lib/crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { handleCommentChange, handleMessagingEvent } from "@/lib/events";
import { drainQueue } from "@/lib/queue";

/** Handshake de verificação do webhook (chamado uma vez, ao cadastrar a URL na Meta). */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge ?? "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

interface WebhookEntry {
  id: string;
  time: number;
  changes?: Array<{ field: string; value: Record<string, unknown> }>;
  messaging?: Array<Record<string, unknown>>;
}

/** Eventos reais: comentários e mensagens (DM, resposta a story, opt-in). */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get("x-hub-signature-256");

  if (!verifyMetaSignature(raw, signature, process.env.INSTAGRAM_APP_SECRET!)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const body = JSON.parse(raw) as { object?: string; entry?: WebhookEntry[] };
  const supabase = supabaseAdmin();

  await supabase
    .from("events")
    .insert({ event_type: body.object ?? "unknown", raw: body });

  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field === "comments") {
        try {
          await handleCommentChange(supabase, change.value);
        } catch (err) {
          console.error("Erro processando comentário:", err);
        }
      }
    }
    for (const msg of entry.messaging ?? []) {
      try {
        await handleMessagingEvent(supabase, msg);
      } catch (err) {
        console.error("Erro processando mensagem:", err);
      }
    }
  }

  // Drena a fila logo em seguida (sem bloquear a resposta ao webhook), pra sensação de instantâneo.
  after(() => drainQueue().catch((err) => console.error("Erro no drain:", err)));

  return NextResponse.json({ ok: true });
}
