import { boardState, getEarned } from "@/lib/progress.server";
import { getSolverId } from "@/lib/solver";

export async function GET() {
  const solverId = await getSolverId(true);
  return Response.json(boardState(await getEarned(solverId)));
}
