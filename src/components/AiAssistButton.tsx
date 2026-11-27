"use client";

import { useState } from "react";
import { generateFieldText, type AiFieldKind } from "@/app/actions/ai";

export default function AiAssistButton({
  targetId,
  kind,
}: {
  targetId: string;
  kind: AiFieldKind;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      const name =
        (document.getElementById("name") as HTMLInputElement | null)?.value ?? "";
      const keywords =
        (document.getElementById("keywords") as HTMLInputElement | null)?.value ?? "";

      const text = await generateFieldText(kind, { name, keywords });

      const target = document.getElementById(targetId) as
        | HTMLTextAreaElement
        | HTMLInputElement
        | null;
      if (target) {
        // Usa o setter nativo (não o do React) e dispara "input" na mão —
        // necessário pra campos controlados (ex.: RemindersEditor) notarem
        // a mudança; em campos não-controlados isso é só um no-op inofensivo.
        const proto = target instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const nativeSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
        nativeSetter?.call(target, text);
        target.dispatchEvent(new Event("input", { bubbles: true }));
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Erro gerando texto com IA:", message);
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      title={error ?? undefined}
      className="flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand transition-colors hover:bg-brand/20 disabled:opacity-60"
    >
      {loading ? "Gerando..." : error ? "Tentar de novo" : "✨ Escrever com IA"}
    </button>
  );
}
