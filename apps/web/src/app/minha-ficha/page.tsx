"use client";

import Link from "next/link";
import { Role } from "@massoterapia/shared";
import { AnamnesisDetails } from "@/components/admin";
import { AppShell } from "@/components/layout";
import { Alert, EmptyState, LoadingState, PageHeader } from "@/components/ui";
import { useAnamnesis } from "@/hooks/useAnamnesis";

export default function MinhaFichaPage() {
  const { anamnesis, isLoading, error } = useAnamnesis();

  return (
    <AppShell requiredRole={Role.CLIENT}>
      <div className="grid gap-6">
        <PageHeader
          title="Minha ficha"
          description="Consulte sua ficha ativa e mantenha as informações atualizadas antes dos próximos atendimentos."
          actions={
            <Link className="inline-flex h-10 items-center rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white" href="/minha-ficha/editar">
              {anamnesis ? "Editar ficha" : "Preencher ficha"}
            </Link>
          }
        />

        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading ? (
          <LoadingState />
        ) : anamnesis ? (
          <AnamnesisDetails anamnesis={anamnesis} />
        ) : (
          <EmptyState
            title="Ficha ainda não preenchida"
            description="A ficha é obrigatória para solicitar agendamentos e ajuda a conduzir o atendimento com segurança."
            action={
              <Link className="inline-flex h-10 items-center rounded-lg bg-sage-700 px-4 text-sm font-semibold text-white" href="/minha-ficha/editar">
                Preencher agora
              </Link>
            }
          />
        )}
      </div>
    </AppShell>
  );
}
