import { riderScore } from "@/lib/scoring";
import { BASE_SEASON, GAME_SEASON } from "@/lib/config";
import { PCS_BASE } from "@/lib/pcs";
import { removeRider } from "./actions";

type Row = { id: string; name: string; pcsSlug: string; base: number | null; game: number | null };

const fmt = (n: number | null) => (n == null ? "…" : n.toLocaleString("en", { maximumFractionDigits: 2 }));

export function TeamTable({ riders, editable }: { riders: Row[]; editable: boolean }) {
  const total = riders.reduce((s, r) => s + riderScore(r.base, r.game), 0);
  return (
    <table>
      <thead>
        <tr>
          <th>Rider</th>
          <th className="num">UCI {BASE_SEASON}</th>
          <th className="num">UCI {GAME_SEASON}</th>
          <th className="num">Score</th>
          {editable && <th />}
        </tr>
      </thead>
      <tbody>
        {riders.map((r) => (
          <tr key={r.id}>
            <td><a href={`${PCS_BASE}/rider/${r.pcsSlug}`} target="_blank" rel="noreferrer">{r.name}</a></td>
            <td className="num">{fmt(r.base)}</td>
            <td className="num">{fmt(r.game)}</td>
            <td className="num">{fmt(riderScore(r.base, r.game))}</td>
            {editable && (
              <td>
                <form action={removeRider}>
                  <input type="hidden" name="riderId" value={r.id} />
                  <button className="link">Remove</button>
                </form>
              </td>
            )}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr><td colSpan={3}>Total</td><td className="num">{fmt(total)}</td>{editable && <td />}</tr>
      </tfoot>
    </table>
  );
}
