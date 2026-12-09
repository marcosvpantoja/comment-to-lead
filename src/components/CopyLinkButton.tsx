"use client";

import { useState } from "react";
import { CopyIcon } from "@/components/icons";

export default function CopyLinkButton({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/f/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex h-8 shrink-0 items-center gap-2 rounded-full border border-current px-3.5 text-[13px] font-light transition-opacity hover:opacity-70"
    >
      <CopyIcon />
      {copied ? "Copiado!" : "Copiar link"}
    </button>
  );
}
