import "server-only";
import { cookies } from "next/headers";

const COOKIE = "ogo_solver";

/** Reads the anonymous solver id from the cookie, creating one when `create` is set (route handlers only). */
export async function getSolverId(create = false): Promise<string | null> {
  const jar = await cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing && /^[0-9a-f-]{36}$/.test(existing)) return existing;
  if (!create) return null;
  const id = crypto.randomUUID();
  jar.set(COOKIE, id, { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 * 365 * 2 });
  return id;
}
