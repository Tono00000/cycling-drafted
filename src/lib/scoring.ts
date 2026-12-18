/**
 * Points a rider scores: what they gained in UCI points versus the base season.
 * A drop counts as 0. Until the base season is known, the rider scores 0, so a
 * missing base never inflates a score.
 */
export function riderScore(base: number | null | undefined, game: number | null | undefined): number {
  if (base == null) return 0;
  return Math.max(0, (game ?? 0) - base);
}

export function teamScore(riders: { base: number | null; game: number | null }[]): number {
  return riders.reduce((sum, r) => sum + riderScore(r.base, r.game), 0);
}
