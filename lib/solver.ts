import "server-only";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { solves } from "@/db/schema";
import { CLUE_SECRETS } from "./clues.server";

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

export type SolvedClue = { clueId: string; reveal: string; solvedAt: string };

export async function getSolved(solverId: string | null): Promise<SolvedClue[]> {
  if (!solverId) return [];
  const rows = await db.select().from(solves).where(eq(solves.solverId, solverId));
  return rows
    .filter((r) => CLUE_SECRETS[r.clueId])
    .map((r) => ({ clueId: r.clueId, reveal: CLUE_SECRETS[r.clueId].reveal, solvedAt: r.solvedAt.toISOString() }));
}
