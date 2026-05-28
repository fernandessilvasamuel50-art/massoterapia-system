export enum Role {
  CLIENT = "CLIENT",
  ADMIN = "ADMIN"
}

export enum AppointmentStatus {
  PENDING_ANALYSIS = "PENDING_ANALYSIS",
  CONFIRMED = "CONFIRMED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  NO_SHOW = "NO_SHOW",
  RESCHEDULE_REQUESTED = "RESCHEDULE_REQUESTED"
}

export enum RiskLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH"
}

export enum MassageType {
  ESTETICA = "ESTETICA",
  RELAXANTE = "RELAXANTE",
  DESPORTIVA = "DESPORTIVA",
  IDOSOS = "IDOSOS"
}

export const LGPD_CONSENT_TEXT =
  "Declaro que as informações fornecidas são verdadeiras e autorizo o uso destes dados para avaliação, segurança e acompanhamento do atendimento de massoterapia. Estou ciente de que informações incorretas ou omitidas podem comprometer a segurança do procedimento.";

export const massageTypeLabels: Record<MassageType, string> = {
  [MassageType.ESTETICA]: "Estética",
  [MassageType.RELAXANTE]: "Relaxante",
  [MassageType.DESPORTIVA]: "Desportiva",
  [MassageType.IDOSOS]: "Idosos"
};

export const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  [AppointmentStatus.PENDING_ANALYSIS]: "Em análise",
  [AppointmentStatus.CONFIRMED]: "Confirmado",
  [AppointmentStatus.COMPLETED]: "Concluído",
  [AppointmentStatus.CANCELLED]: "Cancelado",
  [AppointmentStatus.NO_SHOW]: "Não compareceu",
  [AppointmentStatus.RESCHEDULE_REQUESTED]: "Reagendamento solicitado"
};

export const riskLevelLabels: Record<RiskLevel, string> = {
  [RiskLevel.LOW]: "Baixo",
  [RiskLevel.MEDIUM]: "Médio",
  [RiskLevel.HIGH]: "Alto"
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  addressStreet: string | null;
  addressNumber: string | null;
  addressComplement: string | null;
  addressNeighborhood: string | null;
  addressCity: string | null;
  addressState: string | null;
  addressZipCode: string | null;
  addressReference: string | null;
  role: Role;
  birthDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AnamnesisPayload = {
  massageTypes: MassageType[];
  isPregnant: boolean;
  pregnancyMonths?: number | null;
  familyCancer: boolean;
  familyCancerWho?: string | null;
  hasImplants: boolean;
  implantsDetails?: string | null;
  hadSurgery: boolean;
  surgeryDetails?: string | null;
  hasHypertensionOrHypotension: boolean;
  bloodPressure?: string | null;
  heavyMenstruation: boolean;
  heavyMenstruationDetails?: string | null;
  hasMyoma: boolean;
  usesIUD: boolean;
  hasOvarianCyst: boolean;
  ovarianCystDetails?: string | null;
  hasHernia: boolean;
  herniaDetails?: string | null;
  hasPacemaker: boolean;
  hasRecentFracture: boolean;
  recentFractureDetails?: string | null;
  hasCutsOrInjuries: boolean;
  cutsOrInjuriesDetails?: string | null;
  hasBoneOrMuscleDegeneration: boolean;
  degenerationDetails?: string | null;
  usesMedication: boolean;
  medicationDetails?: string | null;
  isUnderTreatment: boolean;
  treatmentDetails?: string | null;
  smokes: boolean;
  drinksAlcohol: boolean;
  drinksWaterDaily: boolean;
  waterCupsAverage?: number | null;
  exercises: boolean;
  exerciseFrequency?: string | null;
  works: boolean;
  workDescription?: string | null;
  studies: boolean;
  studyDescription?: string | null;
  additionalInfo?: string | null;
  clientSignature: string;
  acceptedTerms: boolean;
};

export type AnamnesisRecord = AnamnesisPayload & {
  id: string;
  userId: string;
  riskLevel: RiskLevel;
  createdAt: string;
  updatedAt: string;
};

export type AppointmentRecord = {
  id: string;
  userId: string;
  scheduledDate: string;
  scheduledTime: string;
  status: AppointmentStatus;
  notes: string | null;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminNoteRecord = {
  id: string;
  userId: string;
  adminId: string;
  note: string;
  createdAt: string;
  admin?: Pick<UserProfile, "id" | "name" | "email">;
};
