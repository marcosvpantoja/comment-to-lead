"use client";

import QualifyChat from "@/components/QualifyChat";
import { submitFunnelLead } from "@/app/actions/funnels";
import type { Funnel, FunnelLeadAnswers } from "@/lib/types";

export default function FunnelChat({
  funnel,
  contactId,
}: {
  funnel: Pick<
    Funnel,
    "id" | "name" | "destination_url" | "agent_name" | "agent_company" | "agent_photo_url"
  >;
  contactId: string | null;
}) {
  // O chat já mostra "Liberando o seu acesso…" antes de chamar esta função.
  // Espera o lead ser gravado e só então leva a pessoa ao material, para a
  // navegação não cancelar o envio. A gravação nunca lança.
  async function handleComplete(answers: FunnelLeadAnswers) {
    try {
      await submitFunnelLead(funnel.id, funnel.name, answers, contactId);
    } finally {
      window.location.assign(funnel.destination_url);
    }
  }

  return (
    <QualifyChat
      agent={{
        name: funnel.agent_name,
        company: funnel.agent_company,
        photoUrl: funnel.agent_photo_url,
      }}
      onComplete={handleComplete}
    />
  );
}
