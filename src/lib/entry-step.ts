/** Step of a public form, kept in the address (`?passo=2`). */
export function entryStep(search: Record<string, unknown>): { passo?: number } {
  const step = Math.floor(Number(search["passo"]));
  return step > 0 && step < 50 ? { passo: step } : {};
}
