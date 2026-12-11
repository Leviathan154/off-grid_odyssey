import InvestigationBoard from "@/components/InvestigationBoard";
import { boardState, getEarned } from "@/lib/progress.server";
import { getSolverId } from "@/lib/solver";

export default async function InvestigationPage() {
  const board = boardState(await getEarned(await getSolverId()));
  return <InvestigationBoard initialBoard={board} />;
}
