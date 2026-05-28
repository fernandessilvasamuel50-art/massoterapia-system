import Link from "next/link";
import { AnamnesisRecord } from "@massoterapia/shared";
import { Card, CardContent, CardHeader } from "@/components/ui";
import { RiskBadge } from "@/components/admin";
import { massageTypesText } from "@/lib/anamnesis";
import { formatDateTime } from "@/lib/format";

export function AnamnesisSummary({ anamnesis }: { anamnesis: AnamnesisRecord }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-graphite-900">Sua ficha ativa</h2>
            <p className="mt-1 text-sm text-graphite-500">Atualizada em {formatDateTime(anamnesis.updatedAt)}</p>
          </div>
          <RiskBadge risk={anamnesis.riskLevel} />
        </div>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="rounded-lg bg-sage-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-700">Modalidades</p>
          <p className="mt-1 text-sm font-semibold text-graphite-900">{massageTypesText(anamnesis.massageTypes)}</p>
        </div>
        <div className="flex justify-end">
          <Link
            href="/minha-ficha/editar"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-sage-200 bg-white px-4 text-sm font-semibold text-sage-800 shadow-control transition hover:bg-sage-50"
          >
            Atualizar ficha
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
