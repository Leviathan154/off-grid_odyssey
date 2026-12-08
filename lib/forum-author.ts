import "server-only";
import { cleanName } from "@/lib/forum";
import { findUserByUsername, getCurrentUser } from "@/lib/auth";

/** Resolves who is posting: logged-in users post as themselves, guests may not borrow a registered username. */
export async function resolveAuthor(rawName: unknown): Promise<{ authorName: string; userId: number | null } | { error: string }> {
  const user = await getCurrentUser();
  if (user) return { authorName: user.username, userId: user.id };
  const authorName = cleanName(rawName);
  if (!authorName) return { error: "Choose a detective handle first." };
  if (await findUserByUsername(authorName)) return { error: "That handle belongs to a registered detective. Log in to use it." };
  return { authorName, userId: null };
}
