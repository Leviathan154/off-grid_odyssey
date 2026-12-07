import InvestigationBoard from "@/components/InvestigationBoard";
import { getSolverId, getSolved } from "@/lib/solver";

export default async function InvestigationPage() {
  const solved = await getSolved(await getSolverId());
  return <InvestigationBoard initialSolved={solved} />;
}
