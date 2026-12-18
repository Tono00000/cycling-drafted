"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { TEAM_SIZE, teamsLocked } from "@/lib/config";
import { fetchRiderName, parseRiderSlug, PcsNotFoundError } from "@/lib/pcs";

export type FormState = { error?: string; ok?: string } | undefined;

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
  teamName: z.string().trim().min(2, "Team name needs 2+ characters.").max(40, "Team name is too long."),
  password: z.string().min(8, "Password needs 8+ characters.").max(200),
});

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, teamName, password } = parsed.data;

  const clash = await db.user.findFirst({
    where: { OR: [{ email }, { teamName: { equals: teamName, mode: "insensitive" } }] },
    select: { email: true },
  });
  if (clash) return { error: clash.email === email ? "That email already has an account." : "That team name is taken." };

  const user = await db.user.create({
    data: { email, teamName, passwordHash: await bcrypt.hash(password, 12) },
  });
  await createSession(user.id);
  redirect("/team");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Wrong email or password." };
  }
  await createSession(user.id);
  redirect("/team");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

async function addPick(userId: string, riderId: string): Promise<{ error?: string; ok?: string }> {
  return db.$transaction(async (tx) => {
    const count = await tx.teamRider.count({ where: { userId } });
    if (count >= TEAM_SIZE) return { error: `Your team already has ${TEAM_SIZE} riders.` };
    const exists = await tx.teamRider.findUnique({ where: { userId_riderId: { userId, riderId } } });
    if (exists) return { error: "That rider is already in your team." };
    await tx.teamRider.create({ data: { userId, riderId } });
    return { ok: "Rider added." };
  }, { isolationLevel: "Serializable" });
}

/** Add a rider by PCS link or slug. Unknown riders are checked on PCS and saved. */
export async function addRiderByLink(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  if (teamsLocked()) return { error: "Teams are locked." };

  const slug = parseRiderSlug(String(form.get("pcs") ?? ""));
  if (!slug) return { error: "Paste a procyclingstats.com rider link, e.g. procyclingstats.com/rider/tadej-pogacar" };

  let rider = await db.rider.findUnique({ where: { pcsSlug: slug } });
  if (!rider) {
    try {
      const name = await fetchRiderName(slug);
      rider = await db.rider.upsert({ where: { pcsSlug: slug }, create: { pcsSlug: slug, name }, update: {} });
    } catch (e) {
      if (e instanceof PcsNotFoundError) return { error: `No rider "${slug}" on procyclingstats.com.` };
      console.error("PCS lookup failed", e);
      return { error: "Couldn't reach procyclingstats.com. Try again in a minute." };
    }
  }
  const res = await addPick(user.id, rider.id);
  revalidatePath("/team");
  return res.ok ? { ok: `${rider.name} added.` } : res;
}

export async function addRiderById(form: FormData) {
  const user = await requireUser();
  if (teamsLocked()) return;
  const riderId = String(form.get("riderId") ?? "");
  if (riderId) await addPick(user.id, riderId);
  revalidatePath("/team");
}

export async function removeRider(form: FormData) {
  const user = await requireUser();
  if (teamsLocked()) return;
  const riderId = String(form.get("riderId") ?? "");
  await db.teamRider.deleteMany({ where: { userId: user.id, riderId } });
  revalidatePath("/team");
}
