"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Alert, Button, FormSection, Input, Textarea } from "@/components/ui";
import { CreateAppointmentInput } from "@/types/api";

type AppointmentFormProps = {
  onSubmit: (input: CreateAppointmentInput) => Promise<void>;
};

export function AppointmentForm({ onSubmit }: AppointmentFormProps) {
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [notes, setNotes] = useState("");
  const [anamnesisConfirmed, setAnamnesisConfirmed] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!scheduledDate || !scheduledTime) {
      setError("Informe data e horário desejados.");
      return;
    }

    if (!anamnesisConfirmed) {
      setError("Confirme que sua ficha continua atualizada antes de agendar.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        scheduledDate,
        scheduledTime,
        notes: notes.trim() || undefined,
        anamnesisConfirmed
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível criar o agendamento.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <FormSection title="Conferência da ficha" description="Antes de agendar, confirme se as informações clínicas seguem atuais.">
        <div className="grid gap-3 rounded-lg border border-graphite-100 bg-graphite-50/60 p-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setAnamnesisConfirmed(true)}
            className={`h-12 rounded-lg border text-sm font-semibold ${anamnesisConfirmed === true ? "border-sage-700 bg-sage-700 text-white" : "border-graphite-200 bg-white text-graphite-700"}`}
          >
            Sim, continuam iguais
          </button>
          <button
            type="button"
            onClick={() => setAnamnesisConfirmed(false)}
            className={`h-12 rounded-lg border text-sm font-semibold ${anamnesisConfirmed === false ? "border-amber-500 bg-amber-50 text-amber-800" : "border-graphite-200 bg-white text-graphite-700"}`}
          >
            Não, preciso atualizar
          </button>
        </div>
        {anamnesisConfirmed === false ? (
          <Alert variant="warning">
            Atualize sua ficha antes de prosseguir. <Link className="font-semibold underline" href="/minha-ficha/editar">Editar ficha</Link>
          </Alert>
        ) : null}
      </FormSection>

      <FormSection title="Sessão desejada">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Data" type="date" value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} />
          <Input label="Horário" type="time" value={scheduledTime} onChange={(event) => setScheduledTime(event.target.value)} />
        </div>
        <Textarea
          label="Observações para a sessão"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Preferências, desconfortos atuais ou informações úteis para o atendimento."
        />
      </FormSection>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting} disabled={anamnesisConfirmed === false}>
          Solicitar agendamento
        </Button>
      </div>
    </form>
  );
}
