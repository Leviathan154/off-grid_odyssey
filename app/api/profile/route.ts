import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req: Request) {
  const me = await getCurrentUser();
  if (!me) return Response.json({ error: "Log in first." }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const bio = typeof b.bio === "string" ? b.bio.trim().slice(0, 500) : "";
  await db.update(users).set({ bio }).where(eq(users.id, me.id));
  return Response.json({ bio });
}
