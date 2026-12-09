"use server";

import { supabaseAdmin } from "@/lib/supabase";
import { isDemo } from "@/lib/demo";
import { getMedia, getMediaById, getProfile, type IgMediaItem } from "@/lib/instagram";
import type { Config } from "@/lib/types";

export async function getConfig(): Promise<Config | null> {
  if (isDemo()) return null;
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from("config")
    .select("*")
    .eq("id", true)
    .maybeSingle();
  return data as Config | null;
}

export async function listMedia() {
  const config = await getConfig();
  if (!config?.access_token || !config?.ig_user_id) return [];
  try {
    return await getMedia(config.ig_user_id, config.access_token);
  } catch (err) {
    console.error("Erro buscando posts:", err);
    return [];
  }
}

export interface IgConnectionStatus {
  connected: boolean;
  profilePictureUrl: string | null;
}

/** Ter um access_token salvo não significa que a conexão funciona — o Meta
 * pode invalidar a sessão a qualquer momento (troca de senha, alerta de
 * segurança etc.), sem apagar o token do banco. Só considera "conectado"
 * depois de confirmar com uma chamada real à API; se falhar, mostra o botão
 * de reconectar em vez de fingir que está tudo certo. */
export async function getIgConnectionStatus(config: Config | null): Promise<IgConnectionStatus> {
  if (!config?.access_token) return { connected: false, profilePictureUrl: null };
  try {
    const profile = await getProfile(config.access_token);
    return {
      connected: true,
      profilePictureUrl: profile.profile_picture_url ?? config.profile_picture_url ?? null,
    };
  } catch (err) {
    console.error("Erro validando conexão do Instagram:", err);
    return { connected: false, profilePictureUrl: null };
  }
}

/** Busca miniatura/permalink de uma lista de posts específicos (pra cards de automação). */
export async function getMediaThumbnails(
  mediaIds: string[],
): Promise<Record<string, IgMediaItem>> {
  const uniqueIds = [...new Set(mediaIds)];
  if (uniqueIds.length === 0) return {};

  const config = await getConfig();
  if (!config?.access_token) return {};

  const results = await Promise.all(
    uniqueIds.map(async (id) => {
      try {
        return await getMediaById(id, config.access_token!);
      } catch {
        return null;
      }
    }),
  );

  const map: Record<string, IgMediaItem> = {};
  uniqueIds.forEach((id, i) => {
    const item = results[i];
    if (item) map[id] = item;
  });
  return map;
}
