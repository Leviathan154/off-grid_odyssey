import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isAvatarId } from "@/lib/avatars";

export async function PATCH(req: Request) {
  const me = await getCurrentUser();
  if (!me) return Response.json({ error: "Log in first." }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  // Only update what was actually sent, so saving a picture never wipes the bio (and vice versa).
  const changes: { bio?: string; avatar?: string } = {};
  if ("bio" in b) changes.bio = typeof b.bio === "string" ? b.bio.trim().slice(0, 500) : "";
  if ("avatar" in b) {
    if (!isAvatarId(b.avatar)) return Response.json({ error: "Pick one of the listed pictures." }, { status: 400 });
    changes.avatar = b.avatar;
  }
  if (Object.keys(changes).length === 0) return Response.json({ error: "Nothing to update." }, { status: 400 });

  await db.update(users).set(changes).where(eq(users.id, me.id));
  return Response.json(changes);
}
