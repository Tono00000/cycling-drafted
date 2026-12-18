import Link from "next/link";
import { globalRanking } from "@/lib/ranking";
import { BASE_SEASON, GAME_SEASON } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Home() {
  const ranking = await globalRanking();
  return (
    <>
      <h1>Global ranking {GAME_SEASON}</h1>
      <p className="muted">
        Each rider scores the UCI points they gain in {GAME_SEASON} over {BASE_SEASON}. <Link href="/rules">Rules</Link>
      </p>
      {ranking.length === 0 ? (
        <p>No teams yet. <Link href="/signup">Be the first.</Link></p>
      ) : (
        <table>
          <thead><tr><th>#</th><th>Team</th><th className="num">Riders</th><th className="num">Points</th></tr></thead>
          <tbody>
            {ranking.map((r, i) => (
              <tr key={r.id}>
                <td>{i > 0 && ranking[i - 1].score === r.score ? "" : i + 1}</td>
                <td><Link href={`/teams/${r.id}`}>{r.teamName}</Link></td>
                <td className="num">{r.riders}</td>
                <td className="num">{fmt(r.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

function fmt(n: number) {
  return n.toLocaleString("en", { maximumFractionDigits: 2 });
}
