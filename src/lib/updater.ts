import { db } from "./db";
import { BASE_SEASON, GAME_SEASON } from "./config";
import { fetchSeasonUciPoints } from "./pcs";

export type UpdateResult = { updated: number; failed: { slug: string; season: number; error: string }[] };

/**
 * Refreshes points for riders on at least one team.
 * 1. Riders missing base-season points get them first (fetched once; that season is over).
 * 2. Then the game season, stalest first.
 * Stops when the time budget runs out, so it fits a serverless time limit.
 */
export async function updatePoints({ budgetMs = 240_000, limit = 1000 } = {}): Promise<UpdateResult> {
  const deadline = Date.now() + budgetMs;
  const result: UpdateResult = { updated: 0, failed: [] };

  const missingBase = await db.rider.findMany({
    where: { picks: { some: {} }, points: { none: { season: BASE_SEASON } } },
    select: { id: true, pcsSlug: true },
    take: limit,
  });

  const gameRows = await db.rider.findMany({
    where: { picks: { some: {} } },
    select: { id: true, pcsSlug: true, points: { where: { season: GAME_SEASON }, select: { fetchedAt: true } } },
  });
  const gameQueue = gameRows
    .sort((a, b) => (a.points[0]?.fetchedAt.getTime() ?? 0) - (b.points[0]?.fetchedAt.getTime() ?? 0))
    .slice(0, limit);

  const jobs = [
    ...missingBase.map((r) => ({ ...r, season: BASE_SEASON })),
    ...gameQueue.map((r) => ({ id: r.id, pcsSlug: r.pcsSlug, season: GAME_SEASON })),
  ];

  for (const job of jobs) {
    if (Date.now() > deadline) break;
    try {
      const points = await fetchSeasonUciPoints(job.pcsSlug, job.season);
      await db.seasonPoints.upsert({
        where: { riderId_season: { riderId: job.id, season: job.season } },
        create: { riderId: job.id, season: job.season, points },
        update: { points, fetchedAt: new Date() },
      });
      result.updated++;
    } catch (e) {
      result.failed.push({ slug: job.pcsSlug, season: job.season, error: String(e) });
    }
  }
  return result;
}
