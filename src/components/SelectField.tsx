"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

type Option = { value: string; label: string };

/** Lista suspensa no estilo do sistema (o menu nativo do navegador não aceita estilo
 * e fica enorme). Envia o valor num campo oculto, então funciona em formulários normais. */
export default function SelectField({
  name,
  options,
  defaultValue,
  compact = false,
  className = "",
}: {
  name: string;
  options: Option[];
  defaultValue?: string;
  compact?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? options[0]?.value ?? "");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const i = options.findIndex((o) => o.value === value);
      const next = options[(i + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length];
      setValue(next.value);
    }
  };

  return (
    <div ref={ref} className={`relative ${className}`} onKeyDown={onKey}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={
          compact
            ? "flex items-center gap-1 rounded-full px-2 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-brand"
            : "flex w-full items-center justify-between gap-3 rounded-[24px] bg-field px-5 py-3 text-left text-base font-light outline-none focus-visible:outline-2 focus-visible:outline-brand"
        }
      >
        <span>{current?.label}</span>
        <ChevronDown size={compact ? 14 : 18} strokeWidth={1.5} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute left-0 z-30 mt-2 max-h-64 min-w-full overflow-y-auto rounded-[20px] border border-border bg-surface p-1.5"
        >
          {options.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                onClick={() => { setValue(o.value); setOpen(false); }}
                className={`flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-full px-4 py-2 text-left text-sm font-light hover:bg-field ${o.value === value ? "bg-field" : ""}`}
              >
                {o.label}
                {o.value === value && <Check size={14} strokeWidth={1.5} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
