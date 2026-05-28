import { RiskLevel, riskLevelLabels } from "@massoterapia/shared";
import { Badge } from "@/components/ui";

export function RiskBadge({ risk }: { risk?: RiskLevel | null }) {
  if (!risk) {
    return <Badge tone="neutral">Sem ficha</Badge>;
  }

  const tone = risk === RiskLevel.HIGH ? "red" : risk === RiskLevel.MEDIUM ? "amber" : "green";
  return <Badge tone={tone}>{riskLevelLabels[risk]}</Badge>;
}
