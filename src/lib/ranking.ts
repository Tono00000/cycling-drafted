import { db } from "./db";
import { BASE_SEASON, GAME_SEASON } from "./config";

export type RankingRow = { id: string; teamName: string; riders: number; score: number };

/** Global ranking. A rider only scores once their base-season points are known. */
export async function globalRanking(): Promise<RankingRow[]> {
  const rows = await db.$queryRaw<{ id: string; teamName: string; riders: number; score: number }[]>`
    SELECT u.id, u."teamName",
           COUNT(tr."riderId")::int AS riders,
           COALESCE(SUM(
             CASE WHEN b.points IS NULL THEN 0
                  ELSE GREATEST(0, COALESCE(g.points, 0) - b.points) END
           ), 0)::float AS score
    FROM "User" u
    LEFT JOIN "TeamRider" tr ON tr."userId" = u.id
    LEFT JOIN "SeasonPoints" b ON b."riderId" = tr."riderId" AND b.season = ${BASE_SEASON}
    LEFT JOIN "SeasonPoints" g ON g."riderId" = tr."riderId" AND g.season = ${GAME_SEASON}
    GROUP BY u.id
    HAVING COUNT(tr."riderId") > 0
    ORDER BY score DESC, u."teamName" ASC`;
  return rows;
}

export async function teamWithPoints(userId: string) {
  const picks = await db.teamRider.findMany({
    where: { userId },
    orderBy: { addedAt: "asc" },
    include: {
      rider: { include: { points: { where: { season: { in: [BASE_SEASON, GAME_SEASON] } } } } },
    },
  });
  return picks.map((p) => ({
    id: p.rider.id,
    name: p.rider.name,
    pcsSlug: p.rider.pcsSlug,
    base: p.rider.points.find((x) => x.season === BASE_SEASON)?.points ?? null,
    game: p.rider.points.find((x) => x.season === GAME_SEASON)?.points ?? null,
  }));
}
