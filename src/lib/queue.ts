import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase";
import { sendMessage, replyToComment } from "@/lib/instagram";
import type { QueueItem, Config } from "@/lib/types";

const HOURLY_LIMIT = 200;
const BATCH_SIZE = 20;
const DELAY_BETWEEN_SENDS_MS = 550; // ~2/s

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendQueueItem(
  supabase: SupabaseClient,
  config: Config,
  item: QueueItem,
) {
  if (item.kind === "public_reply") {
    const payload = item.payload as { comment_id: string; message: string };
    await replyToComment(payload.comment_id, config.access_token!, payload.message);
    return;
  }

  const payload = item.payload as {
    recipient: { id: string } | { comment_id: string };
    messages: Parameters<typeof sendMessage>[3][];
  };
  // Um item pode virar várias mensagens seguidas (uma por quebra de linha no
  // texto original) — envia cada uma com um respiro entre elas, senão chegam
  // todas juntas na mesma fração de segundo.
  for (const message of payload.messages) {
    await sendMessage(config.ig_user_id!, config.access_token!, payload.recipient, message);
    await sleep(DELAY_BETWEEN_SENDS_MS);
  }
}

/** Drena a fila: reivindica um lote com trava atômica e envia respeitando o rate limit. */
export async function drainQueue() {
  const supabase = supabaseAdmin();

  const { data: config } = await supabase
    .from("config")
    .select("*")
    .eq("id", true)
    .maybeSingle();
  if (!config?.access_token || !config?.ig_user_id) return;

  const oneHourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count: sentLastHour } = await supabase
    .from("queue")
    .select("id", { count: "exact", head: true })
    .eq("status", "sent")
    .gte("updated_at", oneHourAgo);

  const remaining = HOURLY_LIMIT - (sentLastHour ?? 0);
  if (remaining <= 0) return;

  const limit = Math.min(remaining, BATCH_SIZE);
  const { data: batch, error } = await supabase.rpc("claim_queue_batch", {
    p_limit: limit,
  });
  if (error || !batch?.length) return;

  for (const item of batch as QueueItem[]) {
    try {
      await sendQueueItem(supabase, config as Config, item);
      await supabase
        .from("queue")
        .update({ status: "sent", updated_at: new Date().toISOString() })
        .eq("id", item.id);
    } catch (err) {
      await supabase
        .from("queue")
        .update({
          status: "failed",
          last_error: String(err),
          attempts: item.attempts + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);
    }
    await sleep(DELAY_BETWEEN_SENDS_MS);
  }
}
