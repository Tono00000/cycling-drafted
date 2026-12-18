import { BASE_SEASON, GAME_SEASON, TEAM_SIZE } from "@/lib/config";

export default function Rules() {
  return (
    <div className="narrow">
      <h1>Rules</h1>
      <ol>
        <li>Pick {TEAM_SIZE} riders. Any rider on procyclingstats.com counts, and anyone can pick any rider.</li>
        <li>Each rider scores the UCI points they earn in {GAME_SEASON} minus the UCI points they earned in {BASE_SEASON}.</li>
        <li>A rider who earns fewer points than last season scores 0, never negative.</li>
        <li>A rider with no points in {BASE_SEASON} scores everything they earn in {GAME_SEASON}.</li>
        <li>Your score is the sum over your {TEAM_SIZE} riders. Highest score wins.</li>
      </ol>
      <p className="muted">
        Season points are the sum of the UCI points shown on each rider&apos;s procyclingstats.com results for that calendar year.
        Points refresh once a day.
      </p>
    </div>
  );
}
