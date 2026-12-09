import Link from "next/link";

/** Marca: um "c" aberto (comentário) com um ponto na abertura (o lead que entra).
 * Anel azul e ponto laranja sobre fundo claro. Variações e regras em
 * docs/branding/branding-book.md; arquivos em docs/branding/assets/. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M33.32 12.89A14.5 14.5 0 1 0 33.32 35.11"
        fill="none"
        stroke="var(--tone-blue)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="36.5" cy="24" r="4.6" fill="var(--tone-orange)" />
    </svg>
  );
}

export default function Logo({ href = "/", size = 32 }: { href?: string; size?: number }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="comment-to-lead">
      <LogoMark size={size} />
      <span className="text-xl font-light tracking-tight">comment-to-lead</span>
    </Link>
  );
}
