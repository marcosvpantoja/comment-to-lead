"use client";

import { useState } from "react";

export interface RankBarPoint {
  label: string;
  value: number;
  /** Cor customizada (hex ou var CSS). Sem isso, usa o laranja da marca — o
   * padrão pra rankings de série única (magnitude, não identidade). */
  color?: string;
}

/** Ranking horizontal: rótulo à esquerda, barra cresce da esquerda, valor na
 * ponta. Sem legenda quando usa a cor padrão (série única, o rótulo já
 * identifica cada barra); com `color` por item (2+ categorias), o próprio
 * rótulo ao lado da barra já cobre a regra de "nunca só cor" — sem caixa de
 * legenda à parte porque cada barra já é autoexplicativa. */
export default function RankBars({
  data,
  labelWidthClass = "w-24",
}: {
  data: RankBarPoint[];
  labelWidthClass?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="flex flex-col gap-3">
      {data.map((d, i) => {
        const widthPct = (d.value / max) * 100;
        const isHovered = hovered === i;

        return (
          <div
            key={d.label}
            className="flex items-center gap-3"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <span className={`${labelWidthClass} shrink-0 truncate text-sm text-foreground/70`}>
              {d.label}
            </span>
            <div className="h-4 min-w-0 flex-1 rounded-full bg-foreground/[0.06]">
              <div
                className={`h-full rounded-full transition-colors ${
                  d.color ? "" : isHovered ? "bg-brand-hover" : "bg-brand"
                }`}
                style={{
                  width: `${Math.max(widthPct, d.value > 0 ? 4 : 0)}%`,
                  backgroundColor: d.color,
                  opacity: d.color && isHovered ? 0.85 : 1,
                }}
              />
            </div>
            <span className="w-8 shrink-0 text-right text-sm font-semibold text-foreground">
              {d.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
