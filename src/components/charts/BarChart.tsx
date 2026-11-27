"use client";

import { useState } from "react";

export interface BarChartPoint {
  label: string;
  value: number;
}

/** Gráfico de colunas de série única (magnitude): laranja da marca, cantos
 * arredondados só no topo, grade recessiva, tooltip por hover. Sem legenda —
 * uma série só, o título do card já diz o que é. */
export default function BarChart({
  data,
  formatValue = (v: number) => String(v),
}: {
  data: BarChartPoint[];
  formatValue?: (v: number) => string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const everyNth = Math.max(1, Math.ceil(data.length / 6));

  return (
    <div className="w-full">
      <div className="relative flex h-40 items-end gap-1">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-px w-full bg-foreground/[0.06]" />
          ))}
        </div>

        {data.map((d, i) => {
          const heightPct = (d.value / max) * 100;
          const isHovered = hovered === i;

          return (
            <div
              key={i}
              className="relative flex h-full flex-1 items-end justify-center"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              tabIndex={0}
              role="img"
              aria-label={`${d.label}: ${formatValue(d.value)}`}
            >
              {isHovered && (
                <div className="pointer-events-none absolute bottom-full z-10 mb-1.5 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs shadow-lg">
                  <span className="font-semibold text-background">{formatValue(d.value)}</span>
                  <span className="ml-1.5 text-background/60">{d.label}</span>
                </div>
              )}
              <div
                className={`w-full max-w-[22px] rounded-t-[4px] transition-colors ${
                  isHovered ? "bg-brand-hover" : "bg-brand"
                }`}
                style={{ height: `${d.value > 0 ? Math.max(heightPct, 3) : 0}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-1">
        {data.map((d, i) => (
          <div key={i} className="flex-1 text-center text-[10px] text-foreground/40">
            {i % everyNth === 0 || i === data.length - 1 ? d.label : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
