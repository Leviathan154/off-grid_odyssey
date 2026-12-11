import { count } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { findUserByUsername, hashPassword, PASSWORD_MAX, PASSWORD_MIN, startSession, USERNAME_RE } from "@/lib/auth";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const username = typeof b.username === "string" ? b.username.trim() : "";
  const password = typeof b.password === "string" ? b.password : "";

  if (!USERNAME_RE.test(username))
    return Response.json({ error: "Usernames are 3–24 characters: letters, numbers, - and _." }, { status: 400 });
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX)
    return Response.json({ error: `Passwords must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters.` }, { status: 400 });
  if (await findUserByUsername(username)) return Response.json({ error: "That username is taken." }, { status: 409 });

  // Only the designated usernames become admins; others must be promoted later.
const passwordHash = await hashPassword(password);
const isAdmin = ["Lethe", "Persephone", "Charon", "Tiresias"].includes(username);

let userId: number;
try {
  const [user] = await db
    .insert(users)
    .values({ username, passwordHash, isAdmin })
    .returning({ id: users.id });
  userId = user.id;
} catch {
  return Response.json({ error: "That username is taken." }, { status: 409 });
}
await startSession(userId);
return Response.json({ username }, { status: 201 });
}
