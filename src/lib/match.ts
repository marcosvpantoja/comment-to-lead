export type MatchType = "contains" | "exact" | "any";

function normalize(s: string) {
  return s.trim().toLowerCase();
}

/** "any" dispara pra qualquer comentário/mensagem, sem checar palavra-chave. */
export function matchesKeyword(
  text: string | null | undefined,
  keywords: string[],
  matchType: MatchType,
): boolean {
  if (matchType === "any") return true;
  if (!text) return false;

  const norm = normalize(text);
  if (matchType === "exact") {
    return keywords.some((k) => normalize(k) === norm);
  }
  return keywords.some((k) => norm.includes(normalize(k)));
}
