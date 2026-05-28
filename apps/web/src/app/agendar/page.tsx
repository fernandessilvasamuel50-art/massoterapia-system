"use client";

import Link from "next/link";
import { useState } from "react";
import { Role } from "@massoterapia/shared";
import { AppointmentForm } from "@/components/forms";
import { AppShell } from "@/components/layout";
import { Alert, EmptyState, LoadingState, PageHeader } from "@/components/ui";
import { useAnamnesis } from "@/hooks/useAnamnesis";
import { appointmentsService } from "@/services/appointments.service";
import { CreateAppointmentInput } from "@/types/api";

export default function AgendarPage() {
  const { anamnesis, isLoading, error } = useAnamnesis();
  const [success, setSuccess] = useState(false);

  async function handleSubmit(input: CreateAppointmentInput) {
    await appointmentsService.create(input);
    setSuccess(true);
  }

  return (
    <AppShell requiredRole={Role.CLIENT}>
      <div className="grid gap-6">
        <PageHeader title="Agendar sessão" description="Solicite uma sessão informando data, horário e observações relevantes para o atendimento." />
        {error ? <Alert variant="danger">{error}</Alert> : null}
        {success ? (
          <Alert variant="success" title="Solicitacao enviada">
            Sua solicitação foi enviada com sucesso. A massoterapeuta irá analisar sua ficha de anamnese antes de confirmar o atendimento. Você receberá atualizações pelo sistema e poderá ser contatado pelo WhatsApp informado no cadastro.
          </Alert>
        ) : null}
        {isLoading ? (
          <LoadingState />
        ) : success ? (
          <div className="flex justify-end">
            <Link className="inline-flex h-10 items-center rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white" href="/meus-agendamentos">
              Ver meus agendamentos
            </Link>
          </div>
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
