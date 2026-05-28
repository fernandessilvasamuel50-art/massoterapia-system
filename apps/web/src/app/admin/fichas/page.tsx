"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RiskLevel, riskLevelLabels, Role } from "@massoterapia/shared";
import { RiskBadge } from "@/components/admin";
import { AppShell } from "@/components/layout";
import { Alert, Button, Card, CardContent, EmptyState, Input, LoadingState, PageHeader, Select } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { adminService } from "@/services/admin.service";
import { AdminClientSummary, RiskFilter } from "@/types/api";

export default function AdminFichasPage() {
  const [clients, setClients] = useState<AdminClientSummary[]>([]);
  const [search, setSearch] = useState("");
  const [risk, setRisk] = useState<RiskFilter>("ALL");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function load(term = search) {
    setIsLoading(true);
    setError(null);
    try {
      setClients(await adminService.clients(term));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar fichas.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void load("");
  }, []);

  const filtered = useMemo(
    () =>
      clients.filter((client) => {
        if (!client.anamnesis) {
          return false;
        }
        return risk === "ALL" ? true : client.anamnesis.riskLevel === risk;
      }),
    [clients, risk]
  );

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(search);
  }

  return (
    <AppShell requiredRole={Role.ADMIN}>
      <div className="grid gap-6">
        <PageHeader title="Fichas de anamnese" description="Audite fichas preenchidas, priorizando clientes com risco médio ou alto." />

        <form onSubmit={handleSearch} className="grid gap-3 rounded-lg border border-graphite-100 bg-white p-4 shadow-control md:grid-cols-[1fr_220px_auto] md:items-end">
          <Input label="Busca" placeholder="Nome, e-mail ou telefone" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select label="Risco" value={risk} onChange={(event) => setRisk(event.target.value as RiskFilter)}>
            <option value="ALL">Todos os riscos</option>
            {Object.values(RiskLevel).map((item) => (
              <option key={item} value={item}>
                {riskLevelLabels[item]}
              </option>
            ))}
          </Select>
          <Button type="submit">Buscar</Button>
        </form>

        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading ? (
          <LoadingState />
        ) : filtered.length ? (
          <div className="grid gap-3">
            {filtered.map((client) => (
              <Card key={client.id}>
                <CardContent className="grid gap-4 md:grid-cols-[1fr_auto_auto] md:items-center">
                  <div>
                    <Link href={`/admin/clientes/${client.id}`} className="font-semibold text-graphite-900 hover:text-sage-800">
                      {client.name}
                    </Link>
                    <p className="mt-1 text-sm text-graphite-500">{client.email}</p>
                    <p className="text-sm text-graphite-500">Atualizada em {formatDateTime(client.anamnesis?.updatedAt)}</p>
                  </div>
                  <RiskBadge risk={client.anamnesis?.riskLevel ?? null} />
                  <Link className="inline-flex h-10 items-center justify-center rounded-lg border border-sage-200 px-4 text-sm font-semibold text-sage-800 hover:bg-sage-50" href={`/admin/clientes/${client.id}`}>
                    Abrir ficha
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="Nenhuma ficha encontrada" description="Não há fichas preenchidas para os filtros selecionados." />
        )}
      </div>
    </AppShell>
  );
}
