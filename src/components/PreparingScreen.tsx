"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { ChatAgent, FunnelLeadAnswers } from "@/lib/types";

const STEP_MS = 950;

const maskEmail = (e: string) => {
  const [user, domain] = e.split("@");
  if (!domain) return e;
  return `${user.slice(0, 2)}${"•".repeat(Math.max(1, user.length - 2))}@${domain}`;
};

/** Tela de espera depois do formulário: em vez de um contador, mostra à pessoa
 * o que ela informou e o que vai receber, passo a passo. Só usa o que ela
 * respondeu e o nome do material; não promete nada além disso. */
export default function PreparingScreen({
  answers,
  materialName,
  agent,
  onDone,
}: {
  answers: FunnelLeadAnswers;
  materialName: string;
  agent: ChatAgent;
  onDone: () => void;
}) {
  const firstName = answers.nome.trim().split(" ")[0];
  const steps: { title: string; lines: string[] }[] = [
    {
      title: "Conferindo seus dados",
      lines: [answers.nome, answers.empresa, maskEmail(answers.email), answers.whatsapp],
    },
    { title: "Separando o seu material", lines: [materialName] },
    {
      title: `Ajustando para ${answers.empresa}`,
      lines: [`Faturamento: ${answers.faturamento}`, `IA na empresa: ${answers.ia}`],
    },
    {
      title: "Liberando o seu acesso",
      lines: [
        agent.name
          ? `${agent.name}${agent.company ? `, da ${agent.company},` : ""} fala com você pelo WhatsApp.`
          : "Nosso time fala com você pelo WhatsApp.",
      ],
    },
  ];

  const [done, setDone] = useState(0); // quantos passos já foram concluídos

  useEffect(() => {
    if (done >= steps.length) {
      const t = setTimeout(onDone, 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setDone((d) => d + 1), STEP_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center overflow-y-auto sm:p-6"
      style={{ backgroundColor: "var(--tone-lilac)", height: "100dvh" }}
    >
      <div className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-surface p-6 sm:h-auto sm:max-h-full sm:rounded-[32px] sm:p-8">
        <p className="text-sm font-light text-foreground/50">Preparando para você</p>
        <h1 className="mt-1 text-4xl font-light leading-tight tracking-tight">
          {firstName}, está quase.
        </h1>

        <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-field" aria-hidden="true">
          <div
            className="h-full rounded-full bg-ink transition-all duration-700"
            style={{ width: `${Math.round((done / steps.length) * 100)}%` }}
          />
        </div>

        <ol className="mt-6 flex flex-col gap-5" aria-live="polite">
          {steps.map((s, i) => {
            const state = i < done ? "done" : i === done ? "active" : "todo";
            return (
              <li
                key={s.title}
                className={`flex gap-4 transition-opacity duration-500 ${state === "todo" ? "opacity-30" : "opacity-100"}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-500 ${
                    state === "done" ? "bg-[var(--tone-lime)] text-ink" : "border border-foreground/30"
                  }`}
                >
                  {state === "done" && <Check size={16} strokeWidth={2} />}
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-normal">{s.title}</p>
                  {state !== "todo" && (
                    <ul className="mt-1 flex flex-col gap-0.5">
                      {s.lines.map((l) => (
                        <li key={l} className="break-words text-base font-light text-foreground/60">
                          {l}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
