/**
 * Turkish-aware text normalization for catalog search: lower-cases with the
 * Turkish locale (İ→i, I→ı), folds diacritics (ç→c, ğ→g, ş→s, ö→o, ü→u) and
 * treats dotless ı as i, so "kalp yetersizligi" matches "Kalp yetersizliği".
 */
export function normalizeForSearch(value: string): string {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when every whitespace-separated term of the query occurs in the text. */
export function matchesQuery(text: string, query: string): boolean {
  const haystack = normalizeForSearch(text);
  const terms = normalizeForSearch(query).split(" ").filter(Boolean);
  return terms.length > 0 && terms.every((term) => haystack.includes(term));
}
