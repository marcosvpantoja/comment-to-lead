"use client";

import { useRef, useState } from "react";
import QualifyChat from "@/components/QualifyChat";
import PreparingScreen from "@/components/PreparingScreen";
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
  const [answers, setAnswers] = useState<FunnelLeadAnswers | null>(null);
  const saving = useRef<Promise<void> | null>(null);
  const agent = {
    name: funnel.agent_name,
    company: funnel.agent_company,
    photoUrl: funnel.agent_photo_url,
  };

  // O lead é gravado enquanto a tela de preparação roda. A navegação só
  // acontece depois da gravação, para não cancelar o envio.
  function handleComplete(a: FunnelLeadAnswers) {
    saving.current = submitFunnelLead(funnel.id, funnel.name, a, contactId).catch(() => {});
    setAnswers(a);
  }

  async function handleDone() {
    await saving.current;
    window.location.assign(funnel.destination_url);
  }

  if (answers) {
    return <PreparingScreen answers={answers} materialName={funnel.name} agent={agent} onDone={handleDone} />;
  }

  return <QualifyChat agent={agent} onComplete={handleComplete} />;
}
