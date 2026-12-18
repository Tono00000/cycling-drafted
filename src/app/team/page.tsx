import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { teamWithPoints } from "@/lib/ranking";
import { TEAM_SIZE, teamLockAt, teamsLocked } from "@/lib/config";
import { AddByLinkForm } from "../forms";
import { TeamTable } from "../team-table";
import { addRiderById } from "../actions";

export const dynamic = "force-dynamic";

export default async function TeamPage({ searchParams }: PageProps<"/team">) {
  const user = await requireUser();
  const riders = await teamWithPoints(user.id);
  const locked = teamsLocked();
  const lockAt = teamLockAt();
  const full = riders.length >= TEAM_SIZE;
  const q = String((await searchParams).q ?? "").trim();

  const picked = new Set(riders.map((r) => r.id));
  const results = q.length >= 2
    ? (await db.rider.findMany({
        where: { name: { contains: q, mode: "insensitive" }, id: { notIn: [...picked] } },
        orderBy: { name: "asc" },
        take: 20,
      }))
    : [];

  return (
    <>
      <h1>{user.teamName}</h1>
      <p className="muted">
        {riders.length}/{TEAM_SIZE} riders.{" "}
        {locked ? "Teams are locked." : lockAt ? `Teams lock ${lockAt.toUTCString()}.` : "Teams can be changed until the lock date is announced."}
      </p>

      {riders.length > 0 && <TeamTable riders={riders} editable={!locked} />}
      <p className="muted small">{"“…” means points haven’t been fetched from procyclingstats.com yet. They update daily."}</p>

      {!locked && !full && (
        <section>
          <h2>Add riders</h2>
          <form className="row" method="get">
            <input name="q" defaultValue={q} placeholder="Search riders already in the game" aria-label="Search riders" />
            <button type="submit">Search</button>
          </form>
          {q.length >= 2 && (
            results.length ? (
              <ul className="results">
                {results.map((r) => (
                  <li key={r.id}>
                    <form action={addRiderById}>
                      <input type="hidden" name="riderId" value={r.id} />
                      {r.name} <button className="link">Add</button>
                    </form>
                  </li>
                ))}
              </ul>
            ) : <p className="muted">No match. Add the rider with their PCS link below.</p>
          )}
          <p>Any rider on procyclingstats.com: paste the link to their page.</p>
          <AddByLinkForm />
        </section>
      )}
    </>
  );
}
