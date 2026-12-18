import "dotenv/config";
import { db } from "../../src/lib/db";
(async () => {
  for (let i = 1; i <= 25; i++) {
    const r = await db.rider.upsert({ where: { pcsSlug: `test-rider-${i}` }, create: { pcsSlug: `test-rider-${i}`, name: `Test Rider ${String(i).padStart(2, "0")}` }, update: {} });
    if (i <= 22) await db.seasonPoints.upsert({ where: { riderId_season: { riderId: r.id, season: 2026 } }, create: { riderId: r.id, season: 2026, points: i * 100 }, update: {} });
    await db.seasonPoints.upsert({ where: { riderId_season: { riderId: r.id, season: 2027 } }, create: { riderId: r.id, season: 2027, points: i % 2 ? i * 150 : i * 50 }, update: {} });
  }
  await db.$disconnect();
})();
