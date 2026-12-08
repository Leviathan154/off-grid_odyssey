import { findUserByUsername, PASSWORD_MAX, startSession, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const username = typeof b.username === "string" ? b.username.trim() : "";
  const password = typeof b.password === "string" ? b.password : "";
  const user = username && password && password.length <= PASSWORD_MAX ? await findUserByUsername(username) : null;
  if (!user || !(await verifyPassword(password, user.passwordHash)))
    return Response.json({ error: "Wrong username or password." }, { status: 401 });
  await startSession(user.id);
  return Response.json({ username: user.username });
}
