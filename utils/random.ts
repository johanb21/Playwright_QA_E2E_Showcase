/**
 * Returns `count` different elements of `items`, in random order (Fisher-Yates shuffle on a copy).
 * Playwright's equivalent of Cypress._.sampleSize: the input array is never mutated.
 */
export function sampleSize<T>(items: readonly T[], count: number): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}
