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
      className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-field px-4 text-sm font-light transition-colors hover:bg-border"
    >
      <CopyIcon />
      {copied ? "Copiado!" : label}
    </button>
  );
}
