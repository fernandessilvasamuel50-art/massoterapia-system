"use client";

import { useRouter } from "next/navigation";
import { Role } from "@massoterapia/shared";
import { AnamnesisForm } from "@/components/forms";
import { AppShell } from "@/components/layout";
import { Alert, LoadingState, PageHeader } from "@/components/ui";
import { useAnamnesis } from "@/hooks/useAnamnesis";
import { anamnesisService } from "@/services/anamnesis.service";
import { AnamnesisPayload } from "@massoterapia/shared";

export default function EditarFichaPage() {
  const router = useRouter();
  const { anamnesis, isLoading, error } = useAnamnesis();

  async function handleSubmit(payload: AnamnesisPayload) {
    if (anamnesis) {
      await anamnesisService.updateMine(payload);
    } else {
      await anamnesisService.create(payload);
    }

    router.replace("/minha-ficha");
  }

  return (
    <AppShell requiredRole={Role.CLIENT}>
      <div className="grid gap-6">
        <PageHeader
          title={anamnesis ? "Editar ficha" : "Preencher ficha"}
          description="Responda com atenção. As informações são usadas para avaliação, segurança e acompanhamento do atendimento."
        />
        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading ? (
          <LoadingState />
        ) : (
          <AnamnesisForm initial={anamnesis} submitLabel={anamnesis ? "Salvar atualização" : "Salvar ficha"} onSubmit={handleSubmit} />
        )}
      </div>
    </AppShell>
  );
}
