/** Les slugs arabes sont décodés avec decodeURIComponent, jamais normalisés (NFD casse les hamza). */
export function decodeSlug(value = ''): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
