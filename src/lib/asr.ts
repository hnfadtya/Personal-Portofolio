export function markErrors(reference: string, hypothesis: string): { word: string; error: boolean }[] {
  const ref = reference.split(/\s+/).filter(Boolean);
  return hypothesis
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) => ({ word, error: word !== ref[i] }));
}
