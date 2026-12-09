"use client";

import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/Spinner";

/** Botão redondo de ação em formulário. Enquanto a ação roda no servidor, mostra o
 * indicador de carregamento e não aceita novo toque (o toque agora tem resposta imediata). */
export function IconButton({ icon, label, ...p }: ComponentProps<"button"> & { icon: ReactNode; label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-label={label}
      aria-busy={pending}
      title={label}
      disabled={pending}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform hover:scale-105 disabled:cursor-wait disabled:opacity-70"
      {...p}
    >
      {pending ? <Spinner size={20} /> : icon}
    </button>
  );
}
