import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

/** Admins grant or revoke admin rights for another account. */
export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  const me = await getCurrentUser();
  if (!me?.isAdmin) return Response.json({ error: "Admins only." }, { status: 403 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return Response.json({ error: "Unknown user." }, { status: 404 });
  if (id === me.id) return Response.json({ error: "You can't change your own admin rights." }, { status: 400 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const [u] = await db.update(users).set({ isAdmin: b.isAdmin === true }).where(eq(users.id, id)).returning({ isAdmin: users.isAdmin });
  if (!u) return Response.json({ error: "Unknown user." }, { status: 404 });
  return Response.json(u);
}
