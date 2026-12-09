/**
 * Design system. Fundamentos e regras em docs/design/design-system.md.
 * Vitrine em /design-system. Componentes sem estado, para funcionar em
 * componentes de servidor; interação fica na tela que os usa.
 */
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";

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
export function ArrowButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform hover:scale-105"
    >
      <ArrowRight size={20} strokeWidth={1.5} />
    </Link>
  );
}

/* ---------- Pílula com contorno ---------- */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex h-9 items-center rounded-full border border-current px-4 text-sm font-light", className)}>
      {children}
    </span>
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

/** Cartão de cor chapada. Em pilha, cada um entra por baixo do seguinte. */
export function ToneCard({
  tone,
  title,
  aside,
  children,
  stacked,
  last,
  zIndex,
}: {
  tone: Tone;
  title: string;
  aside?: ReactNode;
  children?: ReactNode;
  stacked?: boolean;
  last?: boolean;
  zIndex?: number;
}) {
  const t = TONE[tone];
  return (
    <div
      style={{ background: t.bg, color: t.fg, zIndex }}
      className={cx("relative rounded-t-[32px] px-6 pt-6", stacked && "-mt-8", last ? "rounded-b-[32px] pb-6" : "pb-12")}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-3xl font-light leading-tight tracking-tight">{title}</h3>
        {aside && <span className="shrink-0 pt-1 text-sm opacity-80">{aside}</span>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function CardStack({ items }: { items: Omit<Parameters<typeof ToneCard>[0], "stacked" | "last" | "zIndex" | "tone">[] }) {
  return (
    <div className="flex flex-col">
      {items.map((it, i) => (
        <ToneCard key={i} {...it} tone={TONE_CYCLE[i % TONE_CYCLE.length]} stacked={i > 0} last={i === items.length - 1} zIndex={i + 1} />
      ))}
    </div>
  );
}

/* ---------- Navegação flutuante escura ---------- */
export function NavBar({
  items,
}: {
  items: { href?: string; label: string; icon: ReactNode; active?: boolean; action?: () => void | Promise<void> }[];
}) {
  return (
    <nav className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-[min(92vw,28rem)] items-center justify-between rounded-full bg-ink px-4 py-3 text-white shadow-none">
      {items.map((i) => {
        const cls = cx("flex min-w-14 flex-col items-center gap-1 text-[11px] font-light", i.active ? "text-white" : "text-white/50 hover:text-white/80");
        if (i.action) {
          return (
            <form key={i.label} action={i.action}>
              <button type="submit" className={cls}>{i.icon}{i.label}</button>
            </form>
          );
        }
        return (
          <Link key={i.label} href={i.href ?? "#"} aria-current={i.active ? "page" : undefined} className={cls}>
            {i.icon}
            {i.label}
          </Link>
        );
      })}
    </nav>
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
