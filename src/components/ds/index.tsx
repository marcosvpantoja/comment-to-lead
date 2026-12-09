/**
 * Design system. Fundamentos e regras em docs/design/design-system.md.
 * Vitrine em /design-system. Componentes sem estado, para funcionar em
 * componentes de servidor; interação fica na tela que os usa.
 */
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";
export { Pause, Play, Trash2 } from "lucide-react";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Tons ---------- */
export type Tone = "lilac" | "lime" | "blue" | "orange" | "ink";
export const TONE: Record<Tone, { bg: string; fg: string }> = {
  lilac: { bg: "var(--tone-lilac)", fg: "#292b2d" },
  lime: { bg: "var(--tone-lime)", fg: "#292b2d" },
  blue: { bg: "var(--tone-blue)", fg: "#ffffff" },
  orange: { bg: "var(--tone-orange)", fg: "#ffffff" },
  ink: { bg: "var(--ink)", fg: "#ffffff" },
};
export const TONE_CYCLE: Tone[] = ["lilac", "lime", "blue", "orange"];

/* ---------- Tipografia (48 / 36 / 24 / 16 / 12) ---------- */
export function H1({ className, ...p }: ComponentProps<"h1">) {
  return <h1 className={cx("text-5xl font-light leading-[1.05] tracking-tight", className)} {...p} />;
}
export function H2({ className, ...p }: ComponentProps<"h2">) {
  return <h2 className={cx("text-4xl font-light leading-tight tracking-tight", className)} {...p} />;
}
export function H3({ className, ...p }: ComponentProps<"h3">) {
  return <h3 className={cx("text-2xl font-light leading-snug tracking-tight", className)} {...p} />;
}
export function Body({ className, ...p }: ComponentProps<"p">) {
  return <p className={cx("text-base font-light leading-relaxed", className)} {...p} />;
}
export function Caption({ className, ...p }: ComponentProps<"span">) {
  return <span className={cx("text-xs font-normal text-foreground/50", className)} {...p} />;
}

/* ---------- Cabeçalho de seção: (A) Assunto | Sobre, com linha fina ---------- */
export function SectionHeader({ index, subject, about }: { index: string; subject: string; about?: ReactNode }) {
  return (
    <div className="mb-6 border-t border-foreground/30 pt-2">
      <div className="grid grid-cols-[3rem_1fr] gap-x-4 sm:grid-cols-[6rem_14rem_1fr]">
        <Caption className="col-span-full mb-2 grid grid-cols-subgrid">
          <span>Ip</span>
          <span>Subject</span>
          <span className="hidden sm:block">About</span>
        </Caption>
        <span className="text-2xl font-light">({index})</span>
        <span className="text-2xl font-light">{subject}</span>
        {about && <span className="col-span-full mt-2 text-sm font-light sm:col-span-1 sm:mt-0">{about}</span>}
      </div>
    </div>
  );
}

/* ---------- Botões ---------- */
type ButtonProps = ComponentProps<"button"> & { variant?: "primary" | "secondary" | "ghost" };
export function buttonClass(variant: ButtonProps["variant"] = "primary") {
  return cx(
    "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-normal transition-colors disabled:opacity-40",
    variant === "primary" && "bg-ink text-white hover:bg-black",
    variant === "secondary" && "bg-field text-foreground hover:bg-border",
    variant === "ghost" && "text-foreground hover:bg-field",
  );
}
export function Button({ variant, className, ...p }: ButtonProps) {
  return <button className={cx(buttonClass(variant), className)} {...p} />;
}

/** Botão circular escuro com seta, canto dos cartões. */
export function ArrowButton({ href, label, compact }: { href: string; label: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cx(
        "flex shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform hover:scale-105",
        compact ? "h-10 w-10" : "h-11 w-11",
      )}
    >
      <ArrowRight size={compact ? 18 : 20} strokeWidth={1.5} />
    </Link>
  );
}

/* ---------- Pílula com contorno ---------- */
export function Tag({ children, className, small }: { children: ReactNode; className?: string; small?: boolean }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full border border-current font-light",
        small ? "h-7 px-3 text-xs" : "h-9 px-4 text-sm",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Botão circular escuro com ícone linear, igual ao ArrowButton. Para ações em formulário. */
export function IconButton({ icon, label, compact, ...p }: ComponentProps<"button"> & { icon: ReactNode; label: string; compact?: boolean }) {
  return (
    <button
      type="submit"
      aria-label={label}
      title={label}
      className={cx("flex shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform hover:scale-105", compact ? "h-10 w-10" : "h-11 w-11")}
      {...p}
    >
      {icon}
    </button>
  );
}

/* ---------- Abas em pílula (Learn new words | Review words) ---------- */
export function Segmented({ items, active }: { items: string[]; active: string }) {
  return (
    <div role="tablist" className="inline-flex rounded-full bg-field p-1">
      {items.map((i) => (
        <span
          key={i}
          role="tab"
          aria-selected={i === active}
          className={cx(
            "rounded-full px-5 py-2 text-sm font-normal",
            i === active ? "bg-ink text-white" : "text-foreground/60",
          )}
        >
          {i}
        </span>
      ))}
    </div>
  );
}

/* ---------- Campos ---------- */
export function SearchField({ placeholder = "Buscar", filter = true }: { placeholder?: string; filter?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <label className="flex h-12 flex-1 items-center gap-3 rounded-full bg-field px-5 text-foreground/50">
        <Search size={18} strokeWidth={1.5} />
        <input className="w-full bg-transparent text-base font-light text-foreground outline-none placeholder:text-foreground/50" placeholder={placeholder} />
      </label>
      {filter && <SlidersHorizontal size={22} strokeWidth={1.5} aria-hidden />}
    </div>
  );
}

export function Field({ label, hint, ...p }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <Caption>{label}</Caption>
      <input
        className="mt-1 h-12 w-full rounded-full bg-field px-5 text-base font-light outline-none ring-0 placeholder:text-foreground/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        {...p}
      />
      {hint && <Caption className="mt-1 block">{hint}</Caption>}
    </label>
  );
}

/* ---------- Superfícies ---------- */
export function Surface({ children, className, dark }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div className={cx("rounded-[32px] p-6", dark ? "bg-ink text-white" : "bg-surface ring-1 ring-border", className)}>
      {children}
    </div>
  );
}

/** Cartão de cor chapada. Em pilha, cada um entra por baixo do seguinte.
 * `compact` reduz o espaço; `actions` fica na linha do título, à direita. */
export function ToneCard({
  tone,
  title,
  aside,
  actions,
  children,
  stacked,
  last,
  zIndex,
  compact,
}: {
  tone: Tone;
  title: string;
  aside?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  stacked?: boolean;
  last?: boolean;
  zIndex?: number;
  compact?: boolean;
}) {
  const t = TONE[tone];
  return (
    <div
      style={{ background: t.bg, color: t.fg, zIndex }}
      className={cx(
        "relative rounded-t-[32px]",
        compact ? "px-5 pt-4" : "px-6 pt-6",
        stacked && (compact ? "-mt-6" : "-mt-8"),
        last ? cx("rounded-b-[32px]", compact ? "pb-4" : "pb-6") : compact ? "pb-9" : "pb-12",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className={cx("min-w-0 font-light leading-tight tracking-tight", compact ? "truncate text-2xl" : "text-3xl")}>
          {title}
        </h3>
        <div className="flex shrink-0 items-center gap-3">
          {aside && <span className="text-sm opacity-80">{aside}</span>}
          {actions}
        </div>
      </div>
      {children && <div className={cx("flex flex-wrap items-center gap-2", compact ? "mt-2" : "mt-3")}>{children}</div>}
    </div>
  );
}

export function CardStack({
  items,
  compact,
}: {
  items: Omit<Parameters<typeof ToneCard>[0], "stacked" | "last" | "zIndex" | "tone" | "compact">[];
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col">
      {items.map((it, i) => (
        <ToneCard key={i} {...it} compact={compact} tone={TONE_CYCLE[i % TONE_CYCLE.length]} stacked={i > 0} last={i === items.length - 1} zIndex={i + 1} />
      ))}
    </div>
  );
}

/* ---------- Item de navegação lateral (web) ---------- */
export function navItemClass(active?: boolean) {
  return cx(
    "flex h-11 items-center gap-3 rounded-full px-4 text-base font-normal transition-colors",
    active ? "bg-ink text-white" : "text-foreground/60 hover:bg-field hover:text-foreground",
  );
}

/* ---------- Progresso ---------- */
export function Progress({ value, tone = "ink" }: { value: number; tone?: Tone }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-field" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full" style={{ width: `${value}%`, background: TONE[tone].bg }} />
    </div>
  );
}

/* ---------- Nós de fluxo (JTBD / user flow) ---------- */
export function FlowNode({ children, variant = "outline" }: { children: ReactNode; variant?: "outline" | "dark" | "pill" }) {
  return (
    <div
      className={cx(
        "px-6 py-4 text-center text-base font-light",
        variant === "outline" && "rounded-2xl border border-foreground/40 bg-white",
        variant === "dark" && "rounded-2xl bg-ink text-white",
        variant === "pill" && "rounded-full border border-foreground/40 px-5 py-2 text-sm",
      )}
    >
      {children}
    </div>
  );
}

/* ---------- Mensagem de chat ---------- */
export function Bubble({ children, from = "system" }: { children: ReactNode; from?: "system" | "user" }) {
  return (
    <div className={cx("flex", from === "user" && "justify-end")}>
      <div
        className={cx(
          "max-w-[85%] rounded-[24px] px-5 py-3 text-base font-light",
          from === "system" ? "rounded-bl-md bg-field" : "rounded-br-md bg-ink text-white",
        )}
      >
        {children}
      </div>
    </div>
  );
}
