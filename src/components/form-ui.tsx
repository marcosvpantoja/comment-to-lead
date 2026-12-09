export const inputClass =
  "rounded-[24px] bg-field px-5 py-3 text-base font-light outline-none transition-colors placeholder:text-foreground/40 focus-visible:outline-2 focus-visible:outline-brand";
export const labelClass = "text-xs font-normal text-foreground/50";

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[32px] border border-border bg-surface p-6">
      <h2 className="text-2xl font-light tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-base font-light text-foreground/60">{description}</p>}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

export function Toggle({
  name,
  label,
  defaultChecked,
  icon,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-full bg-field px-5 py-3">
      <span className="flex items-center gap-2 text-base font-light">
        {icon}
        {label}
      </span>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative h-5 w-9 shrink-0 rounded-full bg-foreground/20 transition-colors peer-checked:bg-ink after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
    </label>
  );
}
