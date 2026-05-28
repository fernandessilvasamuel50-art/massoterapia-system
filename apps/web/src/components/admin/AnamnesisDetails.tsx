import { AnamnesisRecord, massageTypeLabels } from "@massoterapia/shared";
import { Card, CardContent, CardHeader } from "@/components/ui";
import { boolText, booleanFieldLabels, buildRiskAlerts } from "@/lib/anamnesis";
import { formatDateTime } from "@/lib/format";
import { RiskBadge } from "./RiskBadge";

type AnamnesisDetailsProps = {
  anamnesis: AnamnesisRecord;
};

export function AnamnesisDetails({ anamnesis }: AnamnesisDetailsProps) {
  return (
    <div className="grid gap-5">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-graphite-900">Ficha de anamnese</h2>
              <p className="mt-1 text-sm text-graphite-500">Atualizada em {formatDateTime(anamnesis.updatedAt)}</p>
            </div>
            <RiskBadge risk={anamnesis.riskLevel} />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          <DetailItem label="Tipos de massagem" value={anamnesis.massageTypes.map((type) => massageTypeLabels[type]).join(", ")} />
          <DetailItem label="Informações adicionais" value={anamnesis.additionalInfo || "Não informado"} />
          <DetailItem label="Assinatura" value={anamnesis.clientSignature} />
          <DetailItem label="Termo aceito" value={anamnesis.acceptedTerms ? "Sim" : "Não"} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-graphite-900">Alertas de contraindicação</h2>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2">
            {buildRiskAlerts(anamnesis).map((alert) => (
              <div key={alert} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
                {alert}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-graphite-900">Respostas completas</h2>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {booleanFieldLabels.map((field) => (
              <DetailItem
                key={field.key}
                label={field.label}
                value={`${boolText(anamnesis[field.key])}${field.detailKey && anamnesis[field.detailKey] ? ` - ${String(anamnesis[field.detailKey])}` : ""}`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-graphite-100 bg-graphite-50/60 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-graphite-400">{label}</p>
      <p className="mt-1 text-sm font-medium leading-6 text-graphite-800">{value}</p>
    </div>
  );
}
