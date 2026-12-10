import type { MatchType } from "@/lib/match";

export interface Followup {
  id: string;
  automation_id: string;
  step_order: number;
  kind: "link_message" | "reminder";
  delay_minutes: number;
  /** Texto do lembrete (kind = "reminder"). O link_message usa automation.link_text. */
  text: string | null;
  /** Botão de link próprio e opcional do lembrete — sem os dois preenchidos, vira texto simples. */
  link_button_label: string | null;
  link_url: string | null;
}

export interface Automation {
  id: string;
  name: string;
  active: boolean;
  trigger_comment: boolean;
  trigger_story_reply: boolean;
  trigger_dm: boolean;
  keywords: string[];
  match_type: MatchType;
  specific_media_id: string | null;
  public_reply_enabled: boolean;
  public_replies: string[];
  dm_welcome_text: string | null;
  dm_button_label: string | null;
  require_follow: boolean;
  follow_gate_text: string | null;
  link_text: string | null;
  link_button_label: string | null;
  link_url: string | null;
  created_at: string;
  updated_at: string;
  followups?: Followup[];
}

export interface Config {
  id: true;
  ig_user_id: string | null;
  ig_username: string | null;
  profile_picture_url: string | null;
  access_token: string | null;
  token_expires_at: string | null;
}

export interface Contact {
  id: string;
  ig_id: string;
  username: string | null;
  first_contact_at: string;
  last_user_reply_at: string | null;
  last_automation_id: string | null;
  trello_card_id?: string | null;
}

export type QueueKind =
  | "private_reply"
  | "welcome_dm"
  | "link_message"
  | "reminder"
  | "public_reply";

export type QueueStatus = "pending" | "sending" | "sent" | "failed" | "skipped";

export interface QueueItem {
  id: string;
  contact_id: string;
  automation_id: string | null;
  followup_id: string | null;
  kind: QueueKind;
  payload: Record<string, unknown>;
  comment_id: string | null;
  status: QueueStatus;
  scheduled_at: string;
  claimed_at: string | null;
  attempts: number;
  last_error: string | null;
}

export interface Funnel {
  id: string;
  name: string;
  slug: string;
  destination_url: string;
  active: boolean;
  agent_name: string | null;
  agent_company: string | null;
  agent_photo_url: string | null;
  created_at: string;
  updated_at: string;
  lead_count?: number;
}

/** Quem "conversa" no chat de qualificação — configurado por funil. */
export interface ChatAgent {
  name: string | null;
  company: string | null;
}

export interface FunnelLeadAnswers {
  nome: string;
  empresa: string;
  faturamento: string;
  email: string;
  ia: string;
  whatsapp: string;
}

export interface FunnelLead extends FunnelLeadAnswers {
  id: string;
  funnel_id: string;
  contact_id: string | null;
  created_at: string;
}
