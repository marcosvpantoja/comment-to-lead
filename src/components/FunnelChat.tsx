"use client";

import { useState } from "react";
import QualifyChat from "@/components/QualifyChat";
import BrandLoader from "@/components/BrandLoader";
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
  const [loadingGate, setLoadingGate] = useState(false);

  function handleComplete(answers: FunnelLeadAnswers) {
    void submitFunnelLead(funnel.id, funnel.name, answers, contactId);
    setLoadingGate(true);
  }

  if (loadingGate) {
    return <BrandLoader onDone={() => window.location.assign(funnel.destination_url)} />;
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
