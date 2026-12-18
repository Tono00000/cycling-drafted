// Manual full refresh: `npm run update-points`. No time limit.
import "dotenv/config";
import { updatePoints } from "../src/lib/updater";
import { db } from "../src/lib/db";

updatePoints({ budgetMs: Number.MAX_SAFE_INTEGER, limit: 100_000 })
  .then((r) => {
    console.log(`Updated ${r.updated}, failed ${r.failed.length}`);
    for (const f of r.failed) console.log(`  ${f.slug} ${f.season}: ${f.error}`);
  })
  .finally(() => db.$disconnect());
