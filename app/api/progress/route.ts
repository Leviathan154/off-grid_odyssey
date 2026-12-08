import { getSolverId, getSolved } from "@/lib/solver";

export async function GET() {
  const solverId = await getSolverId(true);
  return Response.json({ solved: await getSolved(solverId) });
}
