import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import marcosFoto from "@/assets/marcos-paixao.jpg";

export interface LeadAnswers {
  nome: string;
  empresa: string;
  faturamento: string;
  email: string;
  ia: string;
  whatsapp: string;
}

type StepKey = keyof LeadAnswers;

interface Step {
  key: StepKey;
  question: (a: Partial<LeadAnswers>) => string;
  type: "text" | "email" | "tel" | "options";
  placeholder?: string;
  options?: string[];
  validate?: (v: string) => boolean;
}

const maskWhats = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/^(\d{2})(\d{5})(\d{4}).*/, "($1) $2-$3")
    .replace(/^(\d{2})(\d{4})(\d{4}).*/, "($1) $2-$3")
    .replace(/^(\d{2})(\d{0,5})$/, "($1) $2")
    .replace(/^(\d{0,2})$/, "$1");
};

const steps: Step[] = [
  {
    key: "nome",
    question: () => "Oi! Eu sou o Marcos Paixão, da 29Tech 👋 Pra começar, qual o seu nome?",
    type: "text",
    placeholder: "Seu nome",
  },
  {
    key: "empresa",
    question: (a) => `Prazer, ${a.nome?.split(" ")[0] ?? ""}! Qual o nome da sua empresa?`,
    type: "text",
    placeholder: "Nome da empresa",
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
    question: () => "Perfeito. Qual o melhor e-mail pra eu te enviar a análise?",
    type: "email",
    placeholder: "seu@email.com",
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
    validate: (v) => v.replace(/\D/g, "").length >= 10,
  },
];

type Bubble = { from: "bot" | "user"; text: string };

const QualifyChat = ({ onComplete }: { onComplete: (a: LeadAnswers) => void }) => {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<LeadAnswers>>({});
  const [typing, setTyping] = useState(true);
  const [value, setValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const step = steps[stepIndex];

  // Ask the current question with a typing delay
  useEffect(() => {
    if (stepIndex >= steps.length) return;
    setTyping(true);
    const t = setTimeout(() => {
      setTyping(false);
      setBubbles((b) => [...b, { from: "bot", text: steps[stepIndex].question(answers) }]);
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
    if (step.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answer)) return;
    if (step.validate && !step.validate(answer)) return;

    const next = { ...answers, [step.key]: answer.slice(0, 200) } as Partial<LeadAnswers>;
    setAnswers(next);
    setBubbles((b) => [...b, { from: "user", text: answer }]);
    setValue("");

    if (stepIndex === steps.length - 1) {
      setTyping(true);
      setTimeout(() => {
        setBubbles((b) => [
          ...b,
          { from: "bot", text: "Show! Liberando o seu acesso agora mesmo…" },
        ]);
        setTyping(false);
        setTimeout(() => onComplete(next as LeadAnswers), 1100);
      }, 800);
      setStepIndex(steps.length);
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const showInput = stepIndex < steps.length && !typing;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center overflow-hidden sm:p-6"
      style={{ backgroundColor: "hsl(var(--primary))", height: "100dvh" }}
    >
      <div className="flex h-full w-full max-w-lg flex-col overflow-hidden bg-[hsl(28,40%,97%)] shadow-2xl sm:h-[80vh] sm:max-h-[680px] sm:rounded-[28px]">
        <div className="flex items-center gap-3 border-b border-[hsl(24,25%,90%)] bg-white px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-4">
          <div className="relative h-11 w-11 shrink-0">
            <img
              src={marcosFoto}
              alt="Marcos Paixão"
              className="h-11 w-11 rounded-full object-cover shadow-sm"
              decoding="sync"
              loading="eager"
            />
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#22c55e] ring-2 ring-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[hsl(20,14%,15%)]">Marcos Paixão</p>
            <p className="text-xs text-[hsl(20,10%,45%)]">
              29Tech · online agora
            </p>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 flex flex-col gap-3">
          {bubbles.map((b, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed animate-fade-in ${
                b.from === "bot"
                  ? "self-start bg-white text-[hsl(20,14%,15%)] rounded-bl-md shadow-sm"
                  : "self-end bg-[hsl(22,90%,92%)] text-[hsl(18,60%,22%)] rounded-br-md"
              }`}
            >
              {b.text}
            </div>
          ))}
          {typing && (
            <div className="self-start rounded-2xl rounded-bl-md bg-white shadow-sm px-4 py-3 flex gap-1">
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  className="h-2 w-2 rounded-full bg-[hsl(20,10%,65%)] animate-bounce"
                  style={{ animationDelay: `${d * 0.15}s` }}
                />
              ))}
            </div>
          )}
        </div>

        {showInput && (
          <div className="border-t border-[hsl(24,25%,90%)] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {step.type === "options" ? (
              <div className="flex flex-wrap gap-2">
                {step.options!.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => submitAnswer(opt)}
                    className="rounded-full border border-[hsl(24,25%,88%)] bg-[hsl(28,40%,97%)] px-4 py-2 text-[15px] text-[hsl(20,14%,20%)] hover:border-primary hover:text-primary transition-colors"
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
                  className="min-w-0 flex-1 rounded-full border border-[hsl(24,25%,88%)] bg-[hsl(28,40%,97%)] px-5 py-3 text-base text-[hsl(20,14%,15%)] placeholder:text-[hsl(20,10%,55%)] focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <button
                  type="submit"
                  aria-label="Enviar resposta"
                  className="h-11 w-11 flex-shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
                >
                  <Send size={18} />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QualifyChat;
