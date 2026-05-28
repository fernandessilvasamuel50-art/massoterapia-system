import { AnamnesisPayload, AnamnesisRecord, MassageType, massageTypeLabels, RiskLevel } from "@massoterapia/shared";

export const booleanFieldLabels: Array<{ key: keyof AnamnesisPayload; label: string; detailKey?: keyof AnamnesisPayload }> = [
  { key: "isPregnant", label: "Gestante", detailKey: "pregnancyMonths" },
  { key: "familyCancer", label: "Histórico familiar de câncer", detailKey: "familyCancerWho" },
  { key: "hasImplants", label: "Implantes", detailKey: "implantsDetails" },
  { key: "hadSurgery", label: "Cirurgia recente ou relevante", detailKey: "surgeryDetails" },
  { key: "hasHypertensionOrHypotension", label: "Hipertensão ou hipotensão", detailKey: "bloodPressure" },
  { key: "heavyMenstruation", label: "Menstruação com fluxo alto", detailKey: "heavyMenstruationDetails" },
  { key: "hasMyoma", label: "Mioma" },
  { key: "usesIUD", label: "DIU" },
  { key: "hasOvarianCyst", label: "Cisto no ovário", detailKey: "ovarianCystDetails" },
  { key: "hasHernia", label: "Hérnia", detailKey: "herniaDetails" },
  { key: "hasPacemaker", label: "Marca-passo" },
  { key: "hasRecentFracture", label: "Fratura recente", detailKey: "recentFractureDetails" },
  { key: "hasCutsOrInjuries", label: "Cortes ou machucados", detailKey: "cutsOrInjuriesDetails" },
  { key: "hasBoneOrMuscleDegeneration", label: "Degeneração óssea ou muscular", detailKey: "degenerationDetails" },
  { key: "usesMedication", label: "Uso de medicamentos", detailKey: "medicationDetails" },
  { key: "isUnderTreatment", label: "Tratamento médico ativo", detailKey: "treatmentDetails" },
  { key: "smokes", label: "Fumante" },
  { key: "drinksAlcohol", label: "Consome bebida alcoólica" },
  { key: "drinksWaterDaily", label: "Bebe água diariamente", detailKey: "waterCupsAverage" },
  { key: "exercises", label: "Pratica exercícios", detailKey: "exerciseFrequency" },
  { key: "works", label: "Trabalha", detailKey: "workDescription" },
  { key: "studies", label: "Estuda", detailKey: "studyDescription" }
];

export const highRiskKeys: Array<keyof AnamnesisPayload> = [
  "isPregnant",
  "hasPacemaker",
  "hadSurgery",
  "hasRecentFracture",
  "familyCancer",
  "hasHypertensionOrHypotension",
  "isUnderTreatment",
  "hasBoneOrMuscleDegeneration"
];

export const mediumRiskKeys: Array<keyof AnamnesisPayload> = [
  "usesMedication",
  "hasHernia",
  "usesIUD",
  "hasMyoma",
  "hasOvarianCyst",
  "hasCutsOrInjuries",
  "heavyMenstruation"
];

export function massageTypesText(types: MassageType[]) {
  return types.map((type) => massageTypeLabels[type]).join(", ");
}

export function buildRiskAlerts(anamnesis: AnamnesisRecord) {
  const activeLabels = booleanFieldLabels
    .filter((field) => Boolean(anamnesis[field.key]))
    .filter((field) => highRiskKeys.includes(field.key) || mediumRiskKeys.includes(field.key))
    .map((field) => field.label);

  if (anamnesis.riskLevel === RiskLevel.LOW) {
    return ["Sem alertas clínicos relevantes informados."];
  }

  return activeLabels.length ? activeLabels : ["Ficha com risco calculado, revise os detalhes clínicos."];
}

export function boolText(value: unknown) {
  return value ? "Sim" : "Não";
}
