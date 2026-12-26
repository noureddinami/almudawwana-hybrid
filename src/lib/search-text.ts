/** Recherche tolérante : sans tashkil ni tatweel, hamzat/ى/ة unifiés. */
export const fold = (text: string) =>
  text.toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

/** Tous les mots de la requête doivent apparaître. */
export const matches = (text: string, query: string) => {
  const t = fold(text);
  return fold(query).split(/\s+/).filter(Boolean).every((w) => t.includes(w));
};
