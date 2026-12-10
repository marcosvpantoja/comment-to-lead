"use server";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

export type AiFieldKind =
  | "link_text"
  | "reminder_text"
  | "public_replies"
  | "follow_gate_text";

const SYSTEM_PROMPT =
  "Você escreve textos curtos para automações de Instagram, imitando a voz de quem manda essas " +
  "mensagens de verdade: direta, casual e humana. Sem tom de vendedor, sem emojis, sem exclamação " +
  "em excesso, sem frases de efeito genéricas de IA ('incrível', 'imperdível', 'não pode perder', " +
  "'amamos'). Fala como uma pessoa mandando mensagem pra outra — cai direto no assunto, pode usar " +
  "gíria brasileira natural (tipo 'e aí', 'TMJ', 'abraço') quando fizer sentido, sem forçar.\n\n" +
  "Exemplos do tom desejado (imite só o estilo, não o conteúdo):\n" +
  '- Resposta pública: "Pronto, te enviei. Lembra de dar uma olhada no direct. E já me segue pra não perder as novas dicas! Abraço"\n' +
  '- DM de boas-vindas: "Olá, tudo bem? Vim te encaminhar esse material 100% gratuito pra você implementar na sua empresa hoje mesmo. Mas como forma de agradecimento, só me segue aqui. Valeu, abraço."\n' +
  '- Lembrete: "E aí? O que achou do material? Ficou com alguma dúvida? Me diz aí.\\n\\nSe quiser receber mais dicas direto na fonte, só entrar na comunidade SEM MANUAL, é gratuito e está no meu perfil."\n\n' +
  "Português do Brasil. Responda só com o texto pedido, sem aspas, sem comentários.";

function buildPrompt(kind: AiFieldKind, context: { name: string; keywords: string }) {
  const base = `Automação de DM do Instagram chamada "${context.name}", disparada pela(s) palavra(s)-chave "${context.keywords}".`;

  switch (kind) {
    case "link_text":
      return (
        `${base} Escreva uma mensagem curta que acompanha o envio de um link/botão, MUITO parecida ` +
        `com o texto de referência abaixo — mesma estrutura, mesma ideia, mesmas frases sempre que ` +
        `possível. Mantenha exatamente estes três elementos: (1) aviso de que o material chegou, ` +
        `(2) a "dica de ouro" de baixar o material e pedir pro Claude Code ajudar a implementar, ` +
        `(3) a frase final sobre separar quem empilha informação de quem coloca em prática. Troque ` +
        `só o mínimo necessário pra soar natural com a palavra-chave "${context.keywords}" — não ` +
        `reescreva do zero, não troque o estilo, não encurte.\n\n` +
        `Texto de referência:\n` +
        `"Show, aqui está o material. E uma dica de ouro: Pega esse material baixa, e pede pro ` +
        `seu Claude Code te ajudar a implementar isso. Isso vale ouro e separa aqueles que ` +
        `empilham informações boas dos que colocam em prática."`
      );
    case "reminder_text":
      return `${base} Escreva um lembrete curto pra pessoa que ainda não clicou no link enviado antes.`;
    case "public_replies":
      return `${base} Escreva UMA única resposta pública, em uma só linha, pra um comentário no Instagram, avisando que a pessoa vai receber uma DM. Não escreva variações nem mais de uma frase.`;
    case "follow_gate_text":
      return `${base} Escreva a DM de boas-vindas inteira: confirme que vai mandar o material e peça, como forma de agradecimento, pra pessoa seguir o perfil antes de tocar no botão abaixo.`;
  }
}

export async function generateFieldText(
  kind: AiFieldKind,
  context: { name: string; keywords: string },
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY não configurada");

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildPrompt(kind, context) },
      ],
      temperature: 0.4,
      max_tokens: 400,
      reasoning_effort: "low",
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq API error (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) {
    const finishReason = data.choices?.[0]?.finish_reason;
    if (finishReason === "length") {
      throw new Error("Groq cortou a resposta antes de terminar (limite de tokens)");
    }
    throw new Error("Groq não retornou texto");
  }
  // Resposta pública é uma linha só: se o modelo mandar mais, fica com a primeira.
  if (kind === "public_replies") return text.split(/\r?\n/).map((l: string) => l.trim()).filter(Boolean)[0] ?? text;
  return text;
}
