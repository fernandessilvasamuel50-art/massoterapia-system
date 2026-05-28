"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Role } from "@massoterapia/shared";
import { AnamnesisDetails, StatusBadge, WhatsAppButton } from "@/components/admin";
import { AppShell } from "@/components/layout";
import { Alert, Button, Card, CardContent, CardHeader, EmptyState, LoadingState, PageHeader, Textarea } from "@/components/ui";
import { formatDate, formatDateTime } from "@/lib/format";
import { formatAddress } from "@/lib/address";
import { adminService } from "@/services/admin.service";
import { AdminClientDetail } from "@/types/api";

export default function AdminClienteDetalhePage() {
  const params = useParams<{ id: string }>();
  const [client, setClient] = useState<AdminClientDetail | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingNote, setIsSavingNote] = useState(false);

  async function load() {
    setIsLoading(true);
    setError(null);
    try {
      setClient(await adminService.clientDetail(params.id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar o cliente.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [params.id]);

  async function handleNoteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note.trim()) {
      return;
    }

    setIsSavingNote(true);
    try {
      await adminService.createClientNote(params.id, note);
      setNote("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível salvar a observação.");
    } finally {
      setIsSavingNote(false);
    }
  }

  return (
    <AppShell requiredRole={Role.ADMIN}>
      <div className="grid gap-6">
        <PageHeader title="Detalhe do cliente" description="Dados pessoais, ficha completa, alertas, histórico e observações internas." />
        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading || !client ? (
          <LoadingState />
        ) : (
          <>
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-base font-semibold text-graphite-900">{client.name}</h2>
                  <WhatsAppButton phone={client.phone} name={client.name} />
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                <Info label="E-mail" value={client.email} />
                <Info label="Telefone" value={client.phone} />
                <Info label="Nascimento" value={formatDate(client.birthDate)} />
                <Info label="Cadastro" value={formatDateTime(client.createdAt)} />
                <div className="md:col-span-2">
                  <Info label="Endereco de atendimento" value={formatAddress(client)} />
                </div>
              </CardContent>
            </Card>

            {client.anamnesis ? (
              <AnamnesisDetails anamnesis={client.anamnesis} />
            ) : (
              <EmptyState title="Ficha pendente" description="Este cliente ainda não preencheu a ficha de anamnese." />
            )}

            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-graphite-900">Histórico de agendamentos</h2>
              </CardHeader>
              <CardContent className="grid gap-3">
                {client.appointments.length ? (
                  client.appointments.map((appointment) => (
                    <div key={appointment.id} className="flex flex-col gap-3 rounded-lg border border-graphite-100 bg-graphite-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-graphite-900">
                          {formatDate(appointment.scheduledDate)} às {appointment.scheduledTime}
                        </p>
                        <p className="mt-1 text-sm text-graphite-500">{appointment.notes || "Sem observação do cliente."}</p>
                        {appointment.internalNotes ? <p className="mt-1 text-sm text-graphite-600">Interno: {appointment.internalNotes}</p> : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={appointment.status} />
                        <WhatsAppButton phone={client.phone} name={client.name} compact />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-graphite-500">Nenhum agendamento registrado.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-graphite-900">Observações internas</h2>
              </CardHeader>
              <CardContent className="grid gap-4">
                <form onSubmit={handleNoteSubmit} className="grid gap-3">
                  <Textarea label="Nova observação" value={note} onChange={(event) => setNote(event.target.value)} />
                  <div className="flex justify-end">
                    <Button type="submit" isLoading={isSavingNote}>
                      Salvar observação
                    </Button>
                  </div>
                </form>
                <div className="grid gap-3">
                  {client.adminNotes.length ? (
                    client.adminNotes.map((adminNote) => (
                      <div key={adminNote.id} className="rounded-lg border border-graphite-100 bg-graphite-50/60 p-4">
                        <p className="text-sm leading-6 text-graphite-800">{adminNote.note}</p>
                        <p className="mt-2 text-xs text-graphite-500">
                          {adminNote.admin?.name ?? "Admin"} em {formatDateTime(adminNote.createdAt)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-graphite-500">Nenhuma observação interna registrada.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-graphite-100 bg-graphite-50/60 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-graphite-400">{label}</p>
      <p className="mt-1 whitespace-pre-line text-sm font-medium text-graphite-800">{value}</p>
    </div>
  );
}
