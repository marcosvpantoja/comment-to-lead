import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import QualifyChat, { type LeadAnswers } from "@/components/QualifyChat";
import BrandLoader from "@/components/BrandLoader";
import { supabase } from "@/integrations/supabase/client";
import { LEAD_KEY, SHEETS_ENDPOINT } from "@/lib/leads";

interface Funnel {
  id: string;
  name: string;
  slug: string;
  destination_url: string;
}

const FunnelPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound">("loading");
  const [loadingGate, setLoadingGate] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!slug) return setState("notfound");
      const { data, error } = await supabase
        .from("funnels")
        .select("id,name,slug,destination_url")
        .eq("slug", slug)
        .eq("active", true)
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) return setState("notfound");
      setFunnel(data);
      setState("ready");
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleComplete = (answers: LeadAnswers) => {
    if (!funnel) return;
    try {
      localStorage.setItem(LEAD_KEY, JSON.stringify(answers));
    } catch {
      /* ignore */
    }

    supabase
      .from("funnel_leads")
      .insert({
        funnel_id: funnel.id,
        nome: answers.nome ?? "",
        empresa: answers.empresa ?? "",
        faturamento: answers.faturamento ?? "",
        email: answers.email ?? "",
        ia: answers.ia ?? "",
        whatsapp: answers.whatsapp ?? "",
      })
      .then(({ error }) => {
        if (error) console.error("Falha ao salvar lead:", error.message);
      });


    void fetch(SHEETS_ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify({
        nome: answers.nome ?? "",
        empresa: answers.empresa ?? "",
        faturamento: answers.faturamento ?? "",
        ia: answers.ia ?? "",
        whatsapp: answers.whatsapp ?? "",
        email: answers.email ?? "",
        agendamento: "Sem agendamento",
        origem: funnel.name,
        data: new Date().toLocaleString("pt-BR"),
      }),
    }).catch(() => undefined);

    setLoadingGate(true);
  };

  if (state === "loading") {
    return <div className="min-h-screen bg-background" />;
  }

  if (state === "notfound") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background px-6 text-center">
        <h1 className="text-2xl font-semibold text-foreground">Funil não encontrado</h1>
        <p className="text-muted-foreground">Este link não existe ou foi desativado.</p>
      </main>
    );
  }

  if (loadingGate) {
    return (
      <BrandLoader
        onDone={() => {
          if (funnel) window.location.href = funnel.destination_url;
        }}
      />
    );
  }

  return <QualifyChat onComplete={handleComplete} />;
};

export default FunnelPage;
