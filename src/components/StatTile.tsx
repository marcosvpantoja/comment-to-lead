import { TONE, type Tone } from "@/components/ds";

/** Indicador. Sem `tone`, superfície clara; com `tone`, cartão de cor chapada. */
export default function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number;
  tone?: Tone;
}) {
  const t = tone ? TONE[tone] : null;
  return (
    <div
      className={`rounded-[32px] p-5 ${t ? "" : "border border-border bg-surface"}`}
      style={t ? { background: t.bg, color: t.fg } : undefined}
    >
      <p className={`text-sm font-light ${t ? "opacity-80" : "text-foreground/60"}`}>{label}</p>
      <p className="mt-2 text-4xl font-light tracking-tight">{value}</p>
    </div>
  );
}
