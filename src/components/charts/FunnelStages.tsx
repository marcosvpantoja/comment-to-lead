export interface StageData {
  step: number;
  label: string;
  /** null = ainda sem integração de dados pra essa etapa. */
  value: number | null;
  note?: string;
}

/** Funil de conversão entre etapas: cada barra larga em proporção ao valor da
 * primeira etapa (base 100%); etapas sem dado ainda ficam tracejadas/mudas, com
 * uma nota explicando que o espaço já está reservado. Cor única (magnitude —
 * é a mesma métrica fluindo por etapas, não categorias diferentes). */
export default function FunnelStages({ stages }: { stages: StageData[] }) {
  const base = stages.find((s) => s.value !== null)?.value || 1;

  return (
    <div className="flex flex-col gap-4">
      {stages.map((s, i) => {
        const prev = i > 0 ? stages[i - 1] : null;
        const conversion =
          prev && prev.value !== null && prev.value > 0 && s.value !== null
            ? Math.round((s.value / prev.value) * 100)
            : null;
        const widthPct = s.value !== null ? Math.max((s.value / base) * 100, 6) : 100;

        return (
          <div key={s.step} className="flex items-center gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-xs font-semibold text-foreground/60">
              {s.step}
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="truncate text-sm text-foreground/70">{s.label}</span>
                <span className="shrink-0 text-sm font-semibold text-foreground">
                  {s.value !== null ? s.value : "—"}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-foreground/[0.06]">
                {s.value !== null ? (
                  <div
                    className="h-full rounded-full bg-brand transition-all"
                    style={{ width: `${widthPct}%` }}
                  />
                ) : (
                  <div className="h-full w-full rounded-full border border-dashed border-foreground/15" />
                )}
              </div>
              {s.note && <p className="mt-1 text-xs text-foreground/40">{s.note}</p>}
            </div>
            {conversion !== null && (
              <span className="shrink-0 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
                {conversion}%
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
