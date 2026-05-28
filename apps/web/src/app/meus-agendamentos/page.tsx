"use client";

import Link from "next/link";
import { Role } from "@massoterapia/shared";
import { AppointmentList } from "@/components/client";
import { AppShell } from "@/components/layout";
import { Alert, EmptyState, LoadingState, PageHeader } from "@/components/ui";
import { useAppointments } from "@/hooks/useAppointments";

export default function MeusAgendamentosPage() {
  const { appointments, isLoading, error } = useAppointments();

  return (
    <AppShell requiredRole={Role.CLIENT}>
      <div className="grid gap-6">
        <PageHeader
          title="Meus agendamentos"
          description="Visualize suas solicitações, confirmações e histórico de sessões."
          actions={
            <Link className="inline-flex h-10 items-center rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white" href="/agendar">
              Novo agendamento
            </Link>
          }
        />
        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading ? (
          <LoadingState />
        ) : appointments.length ? (
          <AppointmentList appointments={appointments} />
        ) : (
          <EmptyState
            title="Nenhum agendamento"
            description="Solicite uma sessão quando desejar. O status será atualizado pela administração."
            action={
              <Link className="inline-flex h-10 items-center rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white" href="/agendar">
                Solicitar sessão
              </Link>
            }
          />
        )}
      </div>
    </AppShell>
  );
}
