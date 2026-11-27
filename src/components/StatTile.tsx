export default function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <p className="text-sm text-foreground/60">{label}</p>
      <p className={`mt-1 text-3xl font-semibold ${accent ? "text-brand" : "text-foreground"}`}>
        {value}
      </p>
    </div>
  );
}
