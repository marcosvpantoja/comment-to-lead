const GRAPH_BASE = "https://graph.instagram.com/v25.0";

/** cache: "no-store" em toda chamada — dados do Instagram mudam a qualquer momento
 * (posts novos, tokens), o Next.js não pode servir uma resposta antiga em cache. */
async function graphFetch(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      `Instagram API error (${res.status}): ${JSON.stringify(data)}`,
    );
  }
  return data;
}

/** Passo 1 do login: troca o "code" do redirect por um token de curta duração. */
export async function exchangeCodeForShortLivedToken(code: string) {
  const form = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!,
    client_secret: process.env.INSTAGRAM_APP_SECRET!,
    grant_type: "authorization_code",
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
    code,
  });
  return graphFetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    body: form,
  }) as Promise<{ access_token: string; user_id: string }>;
}

/** Passo 2: troca o token curto por um token longo (60 dias). */
export async function exchangeForLongLivedToken(shortLivedToken: string) {
  const url = new URL(`${GRAPH_BASE}/access_token`);
  url.searchParams.set("grant_type", "ig_exchange_token");
  url.searchParams.set("client_secret", process.env.INSTAGRAM_APP_SECRET!);
  url.searchParams.set("access_token", shortLivedToken);
  return graphFetch(url.toString()) as Promise<{
    access_token: string;
    expires_in: number;
  }>;
}

/** Renovação semanal do token longo (antes que os 60 dias expirem). */
export async function refreshLongLivedToken(token: string) {
  const url = new URL(`${GRAPH_BASE}/refresh_access_token`);
  url.searchParams.set("grant_type", "ig_refresh_token");
  url.searchParams.set("access_token", token);
  return graphFetch(url.toString()) as Promise<{
    access_token: string;
    expires_in: number;
  }>;
}

export async function getProfile(token: string) {
  const url = new URL(`${GRAPH_BASE}/me`);
  url.searchParams.set(
    "fields",
    "user_id,username,name,profile_picture_url",
  );
  url.searchParams.set("access_token", token);
  return graphFetch(url.toString()) as Promise<{
    user_id: string;
    username: string;
    name?: string;
    profile_picture_url?: string;
  }>;
}

/** Assina os eventos de comentários e mensagens da conta conectada. */
export async function subscribeWebhooks(igUserId: string, token: string) {
  const url = new URL(`${GRAPH_BASE}/${igUserId}/subscribed_apps`);
  url.searchParams.set("subscribed_fields", "comments,messages");
  url.searchParams.set("access_token", token);
  return graphFetch(url.toString(), { method: "POST" });
}

export interface IgMediaItem {
  id: string;
  media_type: string;
  media_product_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  caption?: string;
  permalink?: string;
}

/**
 * A conta costuma postar reels com muito mais frequência que feed, então os
 * 50 itens mais recentes ficam dominados por reels. Pagina até juntar uma
 * quantidade razoável de posts de feed (ou até um teto de páginas), pra o
 * seletor de posts não ficar vazio na aba Feed.
 */
export async function getMedia(igUserId: string, token: string) {
  const firstUrl = new URL(`${GRAPH_BASE}/${igUserId}/media`);
  firstUrl.searchParams.set(
    "fields",
    "id,media_type,media_product_type,media_url,thumbnail_url,caption,permalink",
  );
  firstUrl.searchParams.set("access_token", token);
  firstUrl.searchParams.set("limit", "50");

  const MAX_PAGES = 6;
  const MIN_FEED_ITEMS = 15;

  const items: IgMediaItem[] = [];
  let nextUrl: string | undefined = firstUrl.toString();

  for (let page = 0; page < MAX_PAGES && nextUrl; page++) {
    const data = await graphFetch(nextUrl);
    items.push(...((data.data ?? []) as IgMediaItem[]));
    nextUrl = data.paging?.next;

    const feedSoFar = items.filter((m) => m.media_product_type !== "REELS").length;
    if (feedSoFar >= MIN_FEED_ITEMS) break;
  }

  return items;
}

/** Busca um post específico direto pela API, pra mostrar miniatura em automações antigas. */
export async function getMediaById(mediaId: string, token: string) {
  const url = new URL(`${GRAPH_BASE}/${mediaId}`);
  url.searchParams.set(
    "fields",
    "id,media_type,media_product_type,media_url,thumbnail_url,caption,permalink",
  );
  url.searchParams.set("access_token", token);
  return graphFetch(url.toString()) as Promise<IgMediaItem>;
}

export type IgMessagePayload =
  | { text: string; quick_replies?: Array<{ content_type: "text"; title: string; payload: string }> }
  | {
      attachment: {
        type: "template";
        payload: {
          template_type: "button";
          text: string;
          buttons: Array<{ type: "web_url"; url: string; title: string }>;
        };
      };
    };

export type IgRecipient = { id: string } | { comment_id: string };

/** Envia uma DM. recipient com comment_id fura a janela de 24h (resposta privada). */
export async function sendMessage(
  igUserId: string,
  token: string,
  recipient: IgRecipient,
  message: IgMessagePayload,
) {
  const url = new URL(`${GRAPH_BASE}/${igUserId}/messages`);
  url.searchParams.set("access_token", token);
  return graphFetch(url.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient, message }),
  });
}

/** Resposta pública, visível no próprio comentário. */
export async function replyToComment(
  commentId: string,
  token: string,
  message: string,
) {
  const url = new URL(`${GRAPH_BASE}/${commentId}/replies`);
  url.searchParams.set("access_token", token);
  return graphFetch(url.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
}
