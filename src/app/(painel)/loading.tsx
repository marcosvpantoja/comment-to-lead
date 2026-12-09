import { Spinner } from "@/components/Spinner";

export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-foreground/60">
      <Spinner size={36} />
      <p className="text-base font-light">Carregando…</p>
    </div>
  );
}
