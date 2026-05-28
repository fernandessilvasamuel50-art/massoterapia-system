"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppointmentStatus, appointmentStatusLabels, Role } from "@massoterapia/shared";
import { StatusBadge, WhatsAppButton } from "@/components/admin";
import { AppShell } from "@/components/layout";
import { Alert, Button, Card, CardContent, EmptyState, Input, LoadingState, PageHeader, Select, Textarea } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { appointmentsService } from "@/services/appointments.service";
import { AdminAppointment } from "@/types/api";

export default function AdminAgendamentosPage() {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [status, setStatus] = useState<AppointmentStatus | "ALL">("ALL");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  async function load() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await appointmentsService.getAdmin({ status, date });
      setAppointments(data);
      setNotesDraft(Object.fromEntries(data.map((appointment) => [appointment.id, appointment.internalNotes ?? ""])));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar agendamentos.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load();
  }

  async function updateStatus(id: string, nextStatus: AppointmentStatus) {
    setSavingId(id);
    setError(null);
    try {
      await appointmentsService.updateStatus(id, nextStatus);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível atualizar o status.");
    } finally {
      setSavingId(null);
    }
  }

  async function saveInternalNotes(id: string) {
    setSavingId(id);
    setError(null);
    try {
      await appointmentsService.updateInternalNotes(id, notesDraft[id] ?? "");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível salvar a observação interna.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <AppShell requiredRole={Role.ADMIN}>
      <div className="grid gap-6">
        <PageHeader title="Agendamentos" description="Filtre solicitações, altere status e registre observações internas para cada sessão." />

        <form onSubmit={handleFilter} className="grid gap-3 rounded-lg border border-graphite-100 bg-white p-4 shadow-control md:grid-cols-[1fr_1fr_auto] md:items-end">
          <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus | "ALL")}>
            <option value="ALL">Todos</option>
            {Object.values(AppointmentStatus).map((item) => (
              <option key={item} value={item}>
                {appointmentStatusLabels[item]}
              </option>
            ))}
          </Select>
          <Input label="Data" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          <Button type="submit">Filtrar</Button>
        </form>

        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading ? (
          <LoadingState />
        ) : appointments.length ? (
          <div className="grid gap-4">
            {appointments.map((appointment) => (
              <Card key={appointment.id}>
                <CardContent className="grid gap-4 xl:grid-cols-[1fr_220px_1.2fr_auto] xl:items-start">
                  <div>
                    <p className="font-semibold text-graphite-900">{appointment.user.name}</p>
                    <p className="mt-1 text-sm text-graphite-500">{appointment.user.phone}</p>
                    <p className="text-sm text-graphite-500">{appointment.user.email}</p>
                    <p className="mt-3 text-sm font-medium text-graphite-800">
                      {formatDate(appointment.scheduledDate)} às {appointment.scheduledTime}
                    </p>
                    <p className="mt-1 text-sm text-graphite-500">{appointment.notes || "Sem observações do cliente."}</p>
                  </div>
                  <div className="grid gap-2">
                    <StatusBadge status={appointment.status} />
                    <Select
                      value={appointment.status}
                      onChange={(event) => void updateStatus(appointment.id, event.target.value as AppointmentStatus)}
                      disabled={savingId === appointment.id}
                    >
                      {Object.values(AppointmentStatus).map((item) => (
                        <option key={item} value={item}>
                          {appointmentStatusLabels[item]}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <Textarea
                    label="Observação interna"
                    value={notesDraft[appointment.id] ?? ""}
                    onChange={(event) => setNotesDraft((current) => ({ ...current, [appointment.id]: event.target.value }))}
                  />
                  <div className="grid gap-2">
                    <WhatsAppButton phone={appointment.user.phone} name={appointment.user.name} compact />
                    <Button type="button" variant="outline" isLoading={savingId === appointment.id} onClick={() => void saveInternalNotes(appointment.id)}>
                      Salvar nota
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="Nenhum agendamento" description="Não há agendamentos para os filtros selecionados." />
        )}
      </div>
    </AppShell>
  );
}
