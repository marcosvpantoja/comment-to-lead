"use client";

import { useState } from "react";
import { CopyIcon } from "@/components/icons";

export default function CopyButton({
  text,
  label = "Copiar link",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex shrink-0 items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
    >
      <CopyIcon />
      {copied ? "Copiado!" : label}
    </button>
  );
}
