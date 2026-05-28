"use client";

import Link from "next/link";
import { CalendarPlus, ClipboardCheck, FilePenLine } from "lucide-react";
import { Role } from "@massoterapia/shared";
import { AppShell } from "@/components/layout";
import { AnamnesisSummary, AppointmentList } from "@/components/client";
import { Alert, Card, CardContent, EmptyState, LoadingState, PageHeader } from "@/components/ui";
import { useAnamnesis } from "@/hooks/useAnamnesis";
import { useAppointments } from "@/hooks/useAppointments";
import { useAuth } from "@/hooks/useAuth";
import { formatAddress } from "@/lib/address";

export default function DashboardPage() {
  const anamnesisState = useAnamnesis();
  const appointmentsState = useAppointments();
  const { user } = useAuth();
  const upcoming = appointmentsState.appointments.slice(0, 3);

  return (
    <AppShell requiredRole={Role.CLIENT}>
      <div className="grid gap-6">
        <PageHeader
          title="Dashboard"
          description="Acompanhe sua ficha ativa, solicitações de agendamento e informações importantes do atendimento."
          actions={
            <Link className="inline-flex h-10 items-center gap-2 rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white shadow-control hover:bg-sage-800" href="/agendar">
              <CalendarPlus className="h-4 w-4" />
              Agendar sessão
            </Link>
          }
        />

        <div className="grid gap-4 md:grid-cols-3">
          <QuickCard icon={ClipboardCheck} title="Ficha digital" value={anamnesisState.anamnesis ? "Preenchida" : "Pendente"} />
          <QuickCard icon={CalendarPlus} title="Agendamentos" value={String(appointmentsState.appointments.length)} />
          <QuickCard icon={FilePenLine} title="Atualização" value={anamnesisState.anamnesis ? "Disponível" : "Necessária"} />
        </div>

        {user ? (
          <Card>
            <CardContent>
              <p className="text-sm font-semibold text-graphite-900">Endereco de atendimento</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-graphite-600">{formatAddress(user)}</p>
            </CardContent>
          </Card>
        ) : null}

        {anamnesisState.error ? <Alert variant="danger">{anamnesisState.error}</Alert> : null}
        {anamnesisState.isLoading ? (
          <LoadingState />
        ) : anamnesisState.anamnesis ? (
          <AnamnesisSummary anamnesis={anamnesisState.anamnesis} />
        ) : (
          <EmptyState
            title="Ficha de anamnese pendente"
            description="Preencha sua ficha antes de solicitar qualquer agendamento. Ela será reutilizada em sessões futuras."
            action={
              <Link className="inline-flex h-10 items-center rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white" href="/minha-ficha/editar">
                Preencher ficha
              </Link>
            }
          />
        )}

        <section className="grid gap-4">
          <h2 className="text-lg font-semibold text-graphite-900">Últimos agendamentos</h2>
          {appointmentsState.isLoading ? (
            <LoadingState />
          ) : upcoming.length ? (
            <AppointmentList appointments={upcoming} />
          ) : (
            <EmptyState
              title="Nenhum agendamento encontrado"
              description="Quando você solicitar uma sessão, o status aparecerá aqui."
              action={
                <Link className="inline-flex h-10 items-center rounded-lg border border-sage-200 bg-white px-4 text-sm font-semibold text-sage-800" href="/agendar">
                  Solicitar agendamento
                </Link>
              }
            />
          )}
        </section>
      </div>
    </AppShell>
  );
}

function QuickCard({
  icon: Icon,
  title,
  value
}: {
  icon: typeof ClipboardCheck;
  title: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-graphite-500">{title}</p>
          <p className="mt-2 text-xl font-semibold text-graphite-900">{value}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-sage-50 text-sage-800">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
