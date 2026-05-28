"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Role } from "@massoterapia/shared";
import { RiskBadge, StatusBadge, WhatsAppButton } from "@/components/admin";
import { AppShell } from "@/components/layout";
import { Alert, Button, Card, CardContent, EmptyState, Input, LoadingState, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { adminService } from "@/services/admin.service";
import { AdminClientSummary } from "@/types/api";

export default function AdminClientesPage() {
  const [clients, setClients] = useState<AdminClientSummary[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function load(term = search) {
    setIsLoading(true);
    setError(null);
    try {
      setClients(await adminService.clients(term));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar clientes.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void load("");
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(search);
  }

  return (
    <AppShell requiredRole={Role.ADMIN}>
      <div className="grid gap-6">
        <PageHeader title="Clientes" description="Consulte dados cadastrais, status da ficha, risco clínico e último agendamento." />
        <form onSubmit={handleSearch} className="flex flex-col gap-3 rounded-lg border border-graphite-100 bg-white p-4 shadow-control sm:flex-row">
          <Input className="h-10" placeholder="Buscar por nome, e-mail ou telefone" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Button type="submit" icon={<Search className="h-4 w-4" />}>
            Buscar
          </Button>
        </form>
        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading ? (
          <LoadingState />
        ) : clients.length ? (
          <div className="grid gap-3">
            {clients.map((client) => {
              const lastAppointment = client.appointments[0];
              return (
                <Card key={client.id}>
                  <CardContent className="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-center">
                    <div>
                      <Link href={`/admin/clientes/${client.id}`} className="font-semibold text-graphite-900 hover:text-sage-800">
                        {client.name}
                      </Link>
                      <p className="mt-1 text-sm text-graphite-500">{client.email}</p>
                      <p className="text-sm text-graphite-500">{client.phone}</p>
                      <p className="text-sm text-graphite-500">
                        {[client.addressNeighborhood, client.addressCity, client.addressState].filter(Boolean).join(" - ") || "Endereco nao informado"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <RiskBadge risk={client.anamnesis?.riskLevel ?? null} />
                      <span className="text-sm text-graphite-500">{client.anamnesis ? "Ficha preenchida" : "Ficha pendente"}</span>
                    </div>
                    <div>
                      {lastAppointment ? (
                        <div className="flex flex-col gap-2">
                          <p className="text-sm font-medium text-graphite-800">
                            {formatDate(lastAppointment.scheduledDate)} às {lastAppointment.scheduledTime}
                          </p>
                          <StatusBadge status={lastAppointment.status} />
                        </div>
                      ) : (
                        <p className="text-sm text-graphite-500">Sem agendamentos</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <WhatsAppButton phone={client.phone} name={client.name} compact />
                      <Link className="inline-flex h-10 items-center justify-center rounded-lg border border-sage-200 px-4 text-sm font-semibold text-sage-800 hover:bg-sage-50" href={`/admin/clientes/${client.id}`}>
                        Ver detalhes
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState title="Nenhum cliente encontrado" description="A busca não retornou clientes com os filtros informados." />
        )}
      </div>
    </AppShell>
  );
}
