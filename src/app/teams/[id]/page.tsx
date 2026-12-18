import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { teamWithPoints } from "@/lib/ranking";
import { TeamTable } from "../../team-table";

export const dynamic = "force-dynamic";

export default async function PublicTeam({ params }: PageProps<"/teams/[id]">) {
  const { id } = await params;
  const user = await db.user.findUnique({ where: { id }, select: { id: true, teamName: true } });
  if (!user) notFound();
  const riders = await teamWithPoints(user.id);
  return (
    <>
      <h1>{user.teamName}</h1>
      {riders.length ? <TeamTable riders={riders} editable={false} /> : <p>No riders yet.</p>}
    </>
  );
}
