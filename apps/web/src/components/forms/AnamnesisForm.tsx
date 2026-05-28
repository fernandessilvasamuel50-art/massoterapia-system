"use client";

import { FormEvent, useMemo, useState } from "react";
import { AnamnesisPayload, AnamnesisRecord, LGPD_CONSENT_TEXT, MassageType, massageTypeLabels } from "@massoterapia/shared";
import { Alert, Button, Card, CardContent, Checkbox, FormSection, Input, Textarea } from "@/components/ui";
import { boolText, massageTypesText } from "@/lib/anamnesis";

type ClinicalBooleanField =
  | "isPregnant"
  | "familyCancer"
  | "hasImplants"
  | "hadSurgery"
  | "hasHypertensionOrHypotension"
  | "heavyMenstruation"
  | "hasMyoma"
  | "usesIUD"
  | "hasOvarianCyst"
  | "hasHernia"
  | "hasPacemaker"
  | "hasRecentFracture"
  | "hasCutsOrInjuries"
  | "hasBoneOrMuscleDegeneration"
  | "usesMedication"
  | "isUnderTreatment"
  | "smokes"
  | "drinksAlcohol"
  | "drinksWaterDaily"
  | "exercises"
  | "works"
  | "studies";

type DetailConfig = {
  key: keyof AnamnesisPayload;
  label: string;
  type: "text" | "textarea" | "number";
  placeholder?: string;
};

type QuestionConfig = {
  key: ClinicalBooleanField;
  label: string;
  detail?: DetailConfig;
};

type AnamnesisFormProps = {
  initial?: AnamnesisRecord | null;
  submitLabel: string;
  onSubmit: (payload: AnamnesisPayload) => Promise<void>;
};

const defaultPayload: AnamnesisPayload = {
  massageTypes: [],
  isPregnant: false,
  pregnancyMonths: null,
  familyCancer: false,
  familyCancerWho: null,
  hasImplants: false,
  implantsDetails: null,
  hadSurgery: false,
  surgeryDetails: null,
  hasHypertensionOrHypotension: false,
  bloodPressure: null,
  heavyMenstruation: false,
  heavyMenstruationDetails: null,
  hasMyoma: false,
  usesIUD: false,
  hasOvarianCyst: false,
  ovarianCystDetails: null,
  hasHernia: false,
  herniaDetails: null,
  hasPacemaker: false,
  hasRecentFracture: false,
  recentFractureDetails: null,
  hasCutsOrInjuries: false,
  cutsOrInjuriesDetails: null,
  hasBoneOrMuscleDegeneration: false,
  degenerationDetails: null,
  usesMedication: false,
  medicationDetails: null,
  isUnderTreatment: false,
  treatmentDetails: null,
  smokes: false,
  drinksAlcohol: false,
  drinksWaterDaily: false,
  waterCupsAverage: null,
  exercises: false,
  exerciseFrequency: null,
  works: false,
  workDescription: null,
  studies: false,
  studyDescription: null,
  additionalInfo: null,
  clientSignature: "",
  acceptedTerms: false
};

const clinicalQuestions: QuestionConfig[] = [
  { key: "isPregnant", label: "Está gestante?", detail: { key: "pregnancyMonths", label: "Tempo de gestação em meses", type: "number" } },
  { key: "familyCancer", label: "Possui histórico familiar de câncer?", detail: { key: "familyCancerWho", label: "Quem e qual contexto?", type: "textarea" } },
  { key: "hasImplants", label: "Possui implantes?", detail: { key: "implantsDetails", label: "Detalhes dos implantes", type: "textarea" } },
  { key: "hadSurgery", label: "Realizou cirurgia recente ou relevante?", detail: { key: "surgeryDetails", label: "Detalhes da cirurgia", type: "textarea" } },
  { key: "hasHypertensionOrHypotension", label: "Tem hipertensão ou hipotensão?", detail: { key: "bloodPressure", label: "Pressão média ou observação", type: "text" } },
  { key: "heavyMenstruation", label: "Tem menstruação com fluxo alto?", detail: { key: "heavyMenstruationDetails", label: "Detalhes do fluxo", type: "textarea" } },
  { key: "hasMyoma", label: "Possui mioma?" },
  { key: "usesIUD", label: "Usa DIU?" },
  { key: "hasOvarianCyst", label: "Possui cisto no ovário?", detail: { key: "ovarianCystDetails", label: "Detalhes do cisto", type: "textarea" } },
  { key: "hasHernia", label: "Possui hérnia?", detail: { key: "herniaDetails", label: "Local e detalhes", type: "textarea" } },
  { key: "hasPacemaker", label: "Possui marca-passo?" },
  { key: "hasRecentFracture", label: "Teve fratura recente?", detail: { key: "recentFractureDetails", label: "Detalhes da fratura", type: "textarea" } },
  { key: "hasCutsOrInjuries", label: "Possui cortes, lesões ou machucados?", detail: { key: "cutsOrInjuriesDetails", label: "Local e detalhes", type: "textarea" } },
  { key: "hasBoneOrMuscleDegeneration", label: "Possui degeneração óssea ou muscular?", detail: { key: "degenerationDetails", label: "Detalhes da condição", type: "textarea" } },
  { key: "usesMedication", label: "Usa medicamentos?", detail: { key: "medicationDetails", label: "Medicamentos em uso", type: "textarea" } },
  { key: "isUnderTreatment", label: "Está em tratamento médico?", detail: { key: "treatmentDetails", label: "Tratamento em andamento", type: "textarea" } }
];

const lifestyleQuestions: QuestionConfig[] = [
  { key: "smokes", label: "Fuma?" },
  { key: "drinksAlcohol", label: "Consome bebida alcoólica?" },
  { key: "drinksWaterDaily", label: "Bebe água diariamente?", detail: { key: "waterCupsAverage", label: "Média de copos por dia", type: "number" } },
  { key: "exercises", label: "Pratica exercícios físicos?", detail: { key: "exerciseFrequency", label: "Frequência e modalidade", type: "text" } },
  { key: "works", label: "Trabalha?", detail: { key: "workDescription", label: "Atividade profissional", type: "textarea" } },
  { key: "studies", label: "Estuda?", detail: { key: "studyDescription", label: "Rotina de estudos", type: "textarea" } }
];

export function AnamnesisForm({ initial, submitLabel, onSubmit }: AnamnesisFormProps) {
  const [form, setForm] = useState<AnamnesisPayload>(() => ({
    ...defaultPayload,
    ...initial,
    massageTypes: initial?.massageTypes ?? []
  }));
  const [errors, setErrors] = useState<string[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeMassageTypes = useMemo(() => massageTypesText(form.massageTypes), [form.massageTypes]);

  function setField<K extends keyof AnamnesisPayload>(key: K, value: AnamnesisPayload[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleMassageType(type: MassageType) {
    setForm((current) => ({
      ...current,
      massageTypes: current.massageTypes.includes(type)
        ? current.massageTypes.filter((item) => item !== type)
        : [...current.massageTypes, type]
    }));
  }

  function validate() {
    const nextErrors: string[] = [];

    if (!form.massageTypes.length) {
      nextErrors.push("Selecione ao menos um tipo de massagem.");
    }

    if (form.isPregnant && !form.pregnancyMonths) {
      nextErrors.push("Informe o tempo de gestação.");
    }

    if (!form.clientSignature.trim()) {
      nextErrors.push("Digite a assinatura do cliente.");
    }

    if (!form.acceptedTerms) {
      nextErrors.push("O aceite do termo de responsabilidade é obrigatório.");
    }

    setErrors(nextErrors);
    return nextErrors.length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isReviewing) {
      if (validate()) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setIsReviewing(true);
      }
      return;
    }

    setIsSubmitting(true);
    setErrors([]);
    try {
      await onSubmit({
        ...form,
        clientSignature: form.clientSignature.trim()
      });
    } catch (caught) {
      setErrors([caught instanceof Error ? caught.message : "Não foi possível salvar a ficha."]);
    } finally {
      setIsSubmitting(false);
    }
  }

  function renderDetail(question: QuestionConfig) {
    if (!question.detail || !form[question.key]) {
      return null;
    }

    const detail = question.detail;
    const value = form[detail.key];
    const commonProps = {
      label: detail.label,
      name: String(detail.key),
      placeholder: detail.placeholder
    };

    if (detail.type === "number") {
      return (
        <Input
          {...commonProps}
          type="number"
          min={0}
          value={typeof value === "number" ? value : ""}
          onChange={(event) => {
            const nextValue = event.target.value === "" ? null : Number(event.target.value);
            setField(detail.key, nextValue as AnamnesisPayload[typeof detail.key]);
          }}
        />
      );
    }

    if (detail.type === "textarea") {
      return (
        <Textarea
          {...commonProps}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => setField(detail.key, event.target.value as AnamnesisPayload[typeof detail.key])}
        />
      );
    }

    return (
      <Input
        {...commonProps}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => setField(detail.key, event.target.value as AnamnesisPayload[typeof detail.key])}
      />
    );
  }

  function renderQuestions(questions: QuestionConfig[]) {
    return questions.map((question) => (
      <div key={question.key} className="grid gap-3 rounded-lg border border-graphite-100 bg-graphite-50/50 p-4">
        <BooleanQuestion
          label={question.label}
          value={Boolean(form[question.key])}
          onChange={(value) => setField(question.key, value as AnamnesisPayload[typeof question.key])}
        />
        {renderDetail(question)}
      </div>
    ));
  }

  if (isReviewing) {
    return (
      <form onSubmit={handleSubmit} className="grid gap-5">
        <Alert variant="info" title="Revise antes de confirmar">
          Confira os dados abaixo. Após confirmar, a ficha ficará disponível no seu perfil e no painel administrativo.
        </Alert>
        {errors.length ? <ErrorList errors={errors} /> : null}

        <Card>
          <CardContent className="grid gap-5">
            <ReviewRow label="Tipos de massagem" value={activeMassageTypes} />
            <div className="grid gap-3 md:grid-cols-2">
              {[...clinicalQuestions, ...lifestyleQuestions].map((question) => (
                <ReviewRow key={question.key} label={question.label} value={boolText(form[question.key])} />
              ))}
            </div>
            <ReviewRow label="Informações adicionais" value={form.additionalInfo || "Não informado"} />
            <ReviewRow label="Assinatura" value={form.clientSignature} />
            <ReviewRow label="Termo aceito" value={form.acceptedTerms ? "Sim" : "Não"} />
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => setIsReviewing(false)}>
            Voltar e editar
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {submitLabel}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      {errors.length ? <ErrorList errors={errors} /> : null}

      <FormSection title="Tipo de massagem" description="Selecione uma ou mais modalidades previstas para o atendimento.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(MassageType).map((type) => (
            <Checkbox
              key={type}
              label={massageTypeLabels[type]}
              checked={form.massageTypes.includes(type)}
              onChange={() => toggleMassageType(type)}
            />
          ))}
        </div>
      </FormSection>

      <FormSection title="Condições clínicas" description="As respostas abaixo ajudam a identificar contraindicações e cuidados necessários.">
        {renderQuestions(clinicalQuestions)}
      </FormSection>

      <FormSection title="Hábitos e rotina" description="Informações sobre rotina orientam a condução e o acompanhamento dos atendimentos.">
        {renderQuestions(lifestyleQuestions)}
      </FormSection>

      <FormSection title="Complementos e consentimento">
        <Textarea
          label="Informações adicionais"
          value={form.additionalInfo ?? ""}
          onChange={(event) => setField("additionalInfo", event.target.value)}
          placeholder="Informe alergias, dores, objetivos, restrições ou qualquer dado relevante."
        />
        <Input
          label="Assinatura digitada"
          value={form.clientSignature}
          onChange={(event) => setField("clientSignature", event.target.value)}
          placeholder="Digite seu nome completo"
        />
        <Checkbox
          label="Aceito o termo de responsabilidade"
          description={LGPD_CONSENT_TEXT}
          checked={form.acceptedTerms}
          onChange={(event) => setField("acceptedTerms", event.target.checked)}
        />
      </FormSection>

      <div className="flex justify-end">
        <Button type="submit">Revisar ficha</Button>
      </div>
    </form>
  );
}

function BooleanQuestion({
  label,
  value,
  onChange
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-semibold text-graphite-800">{label}</p>
      <div className="grid w-full grid-cols-2 gap-2 sm:w-44">
        <button
          type="button"
          className={`h-10 rounded-lg border text-sm font-semibold transition ${value ? "border-sage-700 bg-sage-700 text-white" : "border-graphite-200 bg-white text-graphite-600"}`}
          onClick={() => onChange(true)}
        >
          Sim
        </button>
        <button
          type="button"
          className={`h-10 rounded-lg border text-sm font-semibold transition ${!value ? "border-sage-700 bg-sage-700 text-white" : "border-graphite-200 bg-white text-graphite-600"}`}
          onClick={() => onChange(false)}
        >
          Não
        </button>
      </div>
    </div>
  );
}

function ErrorList({ errors }: { errors: string[] }) {
  return (
    <Alert variant="danger" title="Revise os campos obrigatórios">
      <ul className="list-inside list-disc">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    </Alert>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-graphite-100 bg-graphite-50/60 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-graphite-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-graphite-800">{value || "Não informado"}</p>
    </div>
  );
}
