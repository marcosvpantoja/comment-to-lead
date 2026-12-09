"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function CollapsibleCard({
  title,
  description,
  defaultOpen = true,
  children,
}: {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="mb-6 rounded-[32px] border border-border bg-surface p-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <div>
          <h2 className="text-2xl font-light tracking-tight">{title}</h2>
          {description && <p className="mt-1 text-sm font-light text-foreground/50">{description}</p>}
        </div>
        <ChevronDown
          size={18}
          className={`shrink-0 text-foreground/40 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="mt-4">{children}</div>}
    </section>
  );
}
