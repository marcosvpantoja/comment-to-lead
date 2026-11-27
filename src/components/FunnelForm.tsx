import type { Funnel } from "@/lib/types";
import { Section, inputClass, labelClass } from "@/components/form-ui";
import SubmitButton from "@/components/SubmitButton";

export default function FunnelForm({
  funnel,
  action,
}: {
  funnel?: Funnel | null;
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <form action={action} className="flex flex-col gap-5">
      <Section
        title="Formulário"
        description="Cole o link de resultado — o sistema gera um link curto com o chat de qualificação plugado na frente."
      >
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Nome do formulário</span>
          <input
            name="name"
            defaultValue={funnel?.name}
            required
            className={inputClass}
            placeholder="Ex: Diagnóstico gratuito — campanha Instagram"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Link de destino</span>
          <input
            name="destination_url"
            defaultValue={funnel?.destination_url}
            required
            type="url"
            className={inputClass}
            placeholder="https://link-de-resultado.com"
          />
        </label>
      </Section>

      <Section
        title="Atendente do chat"
        description="Quem se apresenta no chat de qualificação. Em branco, o chat usa uma saudação neutra."
      >
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Nome</span>
          <input
            name="agent_name"
            defaultValue={funnel?.agent_name ?? ""}
            maxLength={60}
            className={inputClass}
            placeholder="Ex: Ana Souza"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Empresa</span>
          <input
            name="agent_company"
            defaultValue={funnel?.agent_company ?? ""}
            maxLength={60}
            className={inputClass}
            placeholder="Ex: Sua Empresa"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Link da foto</span>
          <input
            name="agent_photo_url"
            defaultValue={funnel?.agent_photo_url ?? ""}
            type="url"
            className={inputClass}
            placeholder="https://.../foto.jpg"
          />
        </label>
      </Section>

      <SubmitButton
        label={funnel ? "Salvar alterações" : "Gerar link"}
        pendingLabel={funnel ? "Salvando..." : "Gerando..."}
      />
    </form>
  );
}
