"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import type { ChatAgent, FunnelLeadAnswers } from "@/lib/types";

type StepKey = keyof FunnelLeadAnswers;

interface Step {
  key: StepKey;
  question: (a: Partial<FunnelLeadAnswers>, agent: ChatAgent) => string;
  type: "text" | "email" | "tel" | "options";
  placeholder?: string;
  options?: string[];
  validate?: (v: string) => boolean;
  /** Mostrada como bolha do bot quando a validação falha — a resposta da
   * pessoa continua na tela, só não avança de etapa. */
  errorMessage?: string;
}

const maskWhats = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/^(\d{2})(\d{5})(\d{4}).*/, "($1) $2-$3")
    .replace(/^(\d{2})(\d{4})(\d{4}).*/, "($1) $2-$3")
    .replace(/^(\d{2})(\d{0,5})$/, "($1) $2")
    .replace(/^(\d{0,2})$/, "$1");
};

// DDDs válidos no Brasil (Anatel) — barra número com área inexistente.
const VALID_DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19,
  21, 22, 24, 27, 28,
  31, 32, 33, 34, 35, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48, 49,
  51, 53, 54, 55,
  61, 62, 63, 64, 65, 66, 67, 68, 69,
  71, 73, 74, 75, 77, 79,
  81, 82, 83, 84, 85, 86, 87, 88, 89,
  91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

function isValidName(raw: string): boolean {
  const v = raw.trim();
  if (v.length < 2) return false;
  if (!/[a-zA-ZÀ-ÿ]/.test(v)) return false; // precisa ter ao menos uma letra
  if (/^(.)\1+$/.test(v.replace(/\s/g, ""))) return false; // "aaaa", "kkkk"...
  return true;
}

function isValidEmail(raw: string): boolean {
  const v = raw.trim();
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(v)) return false;
  const domain = v.split("@")[1]?.toLowerCase();
  const disposable = [
    "mailinator.com", "tempmail.com", "10minutemail.com", "guerrillamail.com",
    "yopmail.com", "trashmail.com", "fakeinbox.com", "throwawaymail.com",
  ];
  return !disposable.includes(domain ?? "");
}

function isValidWhatsapp(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 10 && digits.length !== 11) return false;
  if (/^(\d)\1+$/.test(digits)) return false; // "11111111111" etc.
  const ddd = Number(digits.slice(0, 2));
  if (!VALID_DDDS.has(ddd)) return false;
  if (digits.length === 11 && digits[2] !== "9") return false; // celular começa com 9
  return true;
}

const steps: Step[] = [
  {
    key: "nome",
    question: (_a, agent) => {
      const who = agent.name ? `Eu sou ${agent.name}${agent.company ? `, da ${agent.company}` : ""}. ` : "";
      return `Oi! ${who}Pra começar, qual o seu nome?`;
    },
    type: "text",
    placeholder: "Seu nome",
    validate: isValidName,
    errorMessage: "Acho que não entendi seu nome, pode me mandar de novo?",
  },
  {
    key: "empresa",
    question: (a) => `Prazer, ${a.nome?.split(" ")[0] ?? ""}! Qual o nome da sua empresa?`,
    type: "text",
    placeholder: "Nome da empresa",
    validate: (v) => v.trim().length >= 2,
    errorMessage: "Acho que não entendi o nome da empresa, pode me mandar de novo?",
  },
  {
    key: "faturamento",
    question: () => "Mais ou menos quanto a empresa fatura por ano?",
    type: "options",
    options: [
      "Até R$ 500 mil",
      "R$ 500 mil a R$ 2 milhões",
      "R$ 2 a 10 milhões",
      "Acima de R$ 10 milhões",
    ],
  },
  {
    key: "email",
    question: () => "Perfeito. Qual o melhor e-mail pra eu te enviar o material?",
    type: "email",
    placeholder: "seu@email.com",
    validate: isValidEmail,
    errorMessage: "Acho que não entendi esse e-mail, pode me mandar de novo?",
  },
  {
    key: "ia",
    question: () => "Você já implementou IA na sua empresa antes?",
    type: "options",
    options: ["Ainda não", "Estamos testando", "Sim, já usamos em produção"],
  },
  {
    key: "whatsapp",
    question: () => "Por último, qual o WhatsApp pra nosso time entrar em contato?",
    type: "tel",
    placeholder: "(11) 99999-9999",
    validate: isValidWhatsapp,
    errorMessage: "Acho que não entendi esse número, pode me mandar de novo com o DDD?",
  },
];

type Bubble = { from: "bot" | "user"; text: string };

export default function QualifyChat({
  agent,
  onComplete,
}: {
  agent: ChatAgent;
  onComplete: (a: FunnelLeadAnswers) => void;
}) {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<FunnelLeadAnswers>>({});
  const [typing, setTyping] = useState(true);
  const [value, setValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const step = steps[stepIndex];

  useEffect(() => {
    if (stepIndex >= steps.length) return;
    const t = setTimeout(() => {
      setTyping(false);
      setBubbles((b) => [...b, { from: "bot", text: steps[stepIndex].question(answers, agent) }]);
      inputRef.current?.focus();
    }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [bubbles, typing]);

  const submitAnswer = (raw: string) => {
    const answer = raw.trim();
    if (!answer) return;

    if (step.validate && !step.validate(answer)) {
      setBubbles((b) => [...b, { from: "user", text: answer }]);
      setValue("");
      setTyping(true);
      setTimeout(() => {
        setBubbles((b) => [
          ...b,
          { from: "bot", text: step.errorMessage ?? "Não entendi. Pode tentar de novo?" },
        ]);
        setTyping(false);
        inputRef.current?.focus();
      }, 700);
      return;
    }

    const next = { ...answers, [step.key]: answer.slice(0, 200) } as Partial<FunnelLeadAnswers>;
    setAnswers(next);
    setBubbles((b) => [...b, { from: "user", text: answer }]);
    setValue("");

    if (stepIndex === steps.length - 1) {
      setTyping(true);
      setTimeout(() => {
        setBubbles((b) => [...b, { from: "bot", text: "Show! Liberando o seu acesso agora mesmo…" }]);
        setTyping(false);
        setTimeout(() => onComplete(next as FunnelLeadAnswers), 1100);
      }, 800);
      setStepIndex(steps.length);
    } else {
      setTyping(true);
      setStepIndex((i) => i + 1);
    }
  };

  const showInput = stepIndex < steps.length && !typing;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center overflow-hidden sm:p-6"
      style={{ backgroundColor: "var(--tone-lilac)", height: "100dvh" }}
    >
      <div className="flex h-full w-full max-w-lg flex-col overflow-hidden bg-surface sm:h-[80vh] sm:max-h-[680px] sm:rounded-[32px]">
        <div className="flex items-center gap-3 px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-5">
          <div className="relative h-11 w-11 shrink-0">
            {agent.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- URL configurada por funil, domínio livre
              <img
                src={agent.photoUrl}
                alt={agent.name ?? "Atendente"}
                width={44}
                height={44}
                className="h-11 w-11 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--tone-blue)] text-base font-light text-white">
                {(agent.name ?? "A").trim().charAt(0).toUpperCase()}
              </span>
            )}
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[var(--tone-lime)] ring-2 ring-white" />
          </div>
          <div>
            <p className="text-base font-normal">{agent.name ?? "Atendimento"}</p>
            <p className="text-xs font-light text-foreground/50">
              {agent.company ? `${agent.company} · ` : ""}online agora
            </p>
          </div>
        </div>

        <div className="px-5 pb-2" aria-hidden="true">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-field">
            <div
              className="h-full rounded-full bg-ink transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((stepIndex / steps.length) * 100))}%` }}
            />
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain px-5 py-5"
        >
          {bubbles.map((b, i) => (
            <div
              key={i}
              className={`max-w-[85%] animate-fade-in rounded-[24px] px-5 py-3 text-base font-light leading-relaxed ${
                b.from === "bot"
                  ? "self-start rounded-bl-md bg-field"
                  : "self-end rounded-br-md bg-ink text-white"
              }`}
            >
              {b.text}
            </div>
          ))}
          {typing && (
            <div className="flex gap-1 self-start rounded-[24px] rounded-bl-md bg-field px-5 py-4">
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  className="h-2 w-2 animate-bounce rounded-full bg-foreground/40"
                  style={{ animationDelay: `${d * 0.15}s` }}
                />
              ))}
            </div>
          )}
        </div>

        {showInput && (
          <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {step.type === "options" ? (
              <div className="flex flex-wrap gap-2">
                {step.options!.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => submitAnswer(opt)}
                    className="rounded-full border border-foreground/40 px-5 py-3 text-base font-light transition-colors hover:bg-ink hover:text-white"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitAnswer(value);
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type={step.type === "email" ? "email" : step.type === "tel" ? "tel" : "text"}
                  value={step.type === "tel" ? maskWhats(value) : value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={step.placeholder}
                  maxLength={step.type === "tel" ? 15 : 200}
                  required
                  className="h-12 min-w-0 flex-1 rounded-full bg-field px-5 text-base font-light placeholder:text-foreground/40 focus-visible:outline-2 focus-visible:outline-brand"
                />
                <button
                  type="submit"
                  aria-label="Enviar resposta"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-black"
                >
                  <Send size={18} strokeWidth={1.5} />
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes qualify-chat-fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: qualify-chat-fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
