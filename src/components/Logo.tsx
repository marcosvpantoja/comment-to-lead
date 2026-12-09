import Link from "next/link";

/** Marca: balão (comentário) com um ponto pequeno que vira um ponto maior (lead).
 * Formas e cores do design system. Arquivo da marca: public/logo.svg. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="var(--tone-blue)"
        d="M16 4H32A12 12 0 0 1 44 16V22A12 12 0 0 1 32 34H22L12 43V33.6A12 12 0 0 1 4 22V16A12 12 0 0 1 16 4Z"
      />
      <circle cx="16.5" cy="19" r="3" fill="#fff" />
      <circle cx="31" cy="19" r="5.5" fill="var(--tone-lime)" />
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
