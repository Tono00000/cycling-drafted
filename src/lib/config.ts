// Season the game is played in, and the season it is compared against.
export const GAME_SEASON = Number(process.env.GAME_SEASON ?? 2027);
export const BASE_SEASON = Number(process.env.BASE_SEASON ?? GAME_SEASON - 1);
export const TEAM_SIZE = 20;

export function teamLockAt(): Date | null {
  const raw = process.env.TEAM_LOCK_AT?.trim();
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function teamsLocked(now = new Date()): boolean {
  const lock = teamLockAt();
  return lock !== null && now >= lock;
}
