import type { Automation, Followup } from "@/lib/types";
import type { IgMediaItem } from "@/lib/instagram";
import { CommentIcon, DmIcon, StoryIcon } from "@/components/icons";
import AiAssistButton from "@/components/AiAssistButton";
import FollowGateTextField from "@/components/FollowGateTextField";
import MediaPicker from "@/components/MediaPicker";
import SelectField from "@/components/SelectField";
import SubmitButton from "@/components/SubmitButton";
import RemindersEditor, { type ReminderDraft } from "@/components/RemindersEditor";
import { Section, Toggle, inputClass, labelClass } from "@/components/form-ui";
import { DEFAULT_OPTIN_BUTTON_LABEL } from "@/lib/automationDefaults";

function followupToDraft(f: Followup): ReminderDraft {
  const totalMinutes = f.delay_minutes;
  const delayDays = Math.floor(totalMinutes / 1440);
  const delayHours = Math.floor((totalMinutes % 1440) / 60);
  const delayMinutes = totalMinutes % 60;
  return {
    key: f.id,
    text: f.text ?? "",
    delayDays,
    delayHours,
    delayMinutes,
    linkButtonLabel: f.link_button_label ?? "",
    linkUrl: f.link_url ?? "",
  };
}

export default function AutomationForm({
  automation,
  media,
  action,
}: {
  automation?: Automation | null;
  media: IgMediaItem[];
  action: (formData: FormData) => Promise<void>;
}) {
  const a = automation;

  const initialReminders: ReminderDraft[] = a
    ? (a.followups ?? [])
        .filter((f) => f.kind === "reminder")
        .sort((x, y) => x.step_order - y.step_order)
        .map(followupToDraft)
    : [
        {
          key: "new-1",
          text: "",
          delayDays: 0,
          delayHours: 1,
          delayMinutes: 0,
          linkButtonLabel: "",
          linkUrl: "",
        },
      ];

  return (
    <form action={action} className="flex flex-col gap-5">
      <Section title="Identificação">
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Nome da automação</span>
          <input
            id="name"
            name="name"
            defaultValue={a?.name}
            required
            className={inputClass}
            placeholder="Ex: Palavra EBOOK no post do lançamento"
          />
        </label>
        <Toggle name="active" label="Ativa" defaultChecked={a?.active ?? true} />
      </Section>

      <Section title="Gatilhos" description="Quando essa automação deve disparar.">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Toggle
            name="trigger_comment"
            label="Comentário"
            defaultChecked={a?.trigger_comment}
            icon={<CommentIcon className="text-brand" />}
          />
          <Toggle
            name="trigger_story_reply"
            label="Resposta a story"
            defaultChecked={a?.trigger_story_reply}
            icon={<StoryIcon className="text-brand" />}
          />
          <Toggle
            name="trigger_dm"
            label="DM direta"
            defaultChecked={a?.trigger_dm}
            icon={<DmIcon className="text-brand" />}
          />
        </div>
      </Section>

      <Section title="Palavra-chave">
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Palavras (separadas por vírgula)</span>
          <input
            id="keywords"
            name="keywords"
            defaultValue={a?.keywords?.join(", ")}
            className={inputClass}
            placeholder="ebook, quero, EU QUERO"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Tipo de match</span>
          <SelectField
            name="match_type"
            defaultValue={a?.match_type ?? "contains"}
            options={[
              { value: "contains", label: "Contém a palavra" },
              { value: "exact", label: "Exatamente a palavra" },
              { value: "any", label: "Qualquer comentário/mensagem" },
            ]}
          />
        </label>
      </Section>

      <Section
        title="Post específico"
        description="Deixe em branco pra valer em qualquer post/reels."
      >
        <MediaPicker initialMedia={media} initialSelectedId={a?.specific_media_id ?? null} />
      </Section>

      <Section title="Resposta pública" description="Opcional: responder o comentário publicamente.">
        <Toggle
          name="public_reply_enabled"
          label="Responder publicamente o comentário"
          defaultChecked={a?.public_reply_enabled}
        />
        <label className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={labelClass}>
              Variações (uma por linha, sorteia entre elas)
            </span>
            <AiAssistButton targetId="public_replies" kind="public_replies" />
          </div>
          <textarea
            id="public_replies"
            name="public_replies"
            defaultValue={a?.public_replies?.join("\n")}
            rows={3}
            className={inputClass}
            placeholder={"Já te chamei no DM! 💌\nVai lá no direct 😉"}
          />
        </label>
      </Section>

      <Section
        title="DM de boas-vindas"
        description="Sempre pede pra seguir o perfil antes de liberar o material. Não é uma verificação real — o Instagram não permite checar programaticamente se alguém te segue, então isso é só um pedido."
      >
        <FollowGateTextField initialValue={a?.follow_gate_text} />
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>
            Texto do botão de resposta rápida
          </span>
          <input
            name="dm_button_label"
            defaultValue={a?.dm_button_label ?? DEFAULT_OPTIN_BUTTON_LABEL}
            required
            className={inputClass}
          />
        </label>
      </Section>

      <Section title="Link" description="Enviado após o toque no botão.">
        <label className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={labelClass}>Texto</span>
            <AiAssistButton targetId="link_text" kind="link_text" />
          </div>
          <textarea
            id="link_text"
            name="link_text"
            defaultValue={a?.link_text ?? ""}
            rows={2}
            className={inputClass}
          />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Rótulo do botão</span>
            <input
              name="link_button_label"
              defaultValue={a?.link_button_label ?? ""}
              className={inputClass}
              placeholder="Acessar"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>URL</span>
            <input
              name="link_url"
              defaultValue={a?.link_url ?? ""}
              type="url"
              className={inputClass}
              placeholder="https://..."
            />
          </label>
        </div>
      </Section>

      <Section
        title="Lembretes"
        description="Enviados depois do link, caso a pessoa não tenha respondido. O prazo de cada um conta a partir do lembrete anterior (não do início) — ex.: 1h e depois mais 1h envia às 1h e 2h, não os dois juntos."
      >
        <RemindersEditor initial={initialReminders} />
      </Section>

      <SubmitButton
        label={a ? "Salvar alterações" : "Criar automação"}
        pendingLabel={a ? "Salvando..." : "Criando..."}
      />
    </form>
  );
}
