"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Role } from "@massoterapia/shared";
import { AppointmentForm } from "@/components/forms";
import { AppShell } from "@/components/layout";
import { Alert, EmptyState, LoadingState, PageHeader } from "@/components/ui";
import { useAnamnesis } from "@/hooks/useAnamnesis";
import { appointmentsService } from "@/services/appointments.service";
import { CreateAppointmentInput } from "@/types/api";

export default function AgendarPage() {
  const router = useRouter();
  const { anamnesis, isLoading, error } = useAnamnesis();

  async function handleSubmit(input: CreateAppointmentInput) {
    await appointmentsService.create(input);
    router.replace("/meus-agendamentos");
  }

  return (
    <AppShell requiredRole={Role.CLIENT}>
      <div className="grid gap-6">
        <PageHeader title="Agendar sessão" description="Solicite uma sessão informando data, horário e observações relevantes para o atendimento." />
        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading ? (
          <LoadingState />
        ) : anamnesis ? (
          <AppointmentForm onSubmit={handleSubmit} />
        ) : (
          <EmptyState
            title="Ficha obrigatória"
            description="Você precisa preencher a ficha de anamnese antes de solicitar um agendamento."
            action={
              <Link className="inline-flex h-10 items-center rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white" href="/minha-ficha/editar">
                Preencher ficha
              </Link>
            }
          />
        )}
      </div>
    </AppShell>
  );
}
