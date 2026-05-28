import {
  AdminNoteRecord,
  AnamnesisRecord,
  AppointmentRecord,
  AppointmentStatus,
  RiskLevel,
  UserProfile
} from "@massoterapia/shared";

export type AuthResponse = {
  accessToken: string;
  user: UserProfile;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
  birthDate?: string;
  addressStreet: string;
  addressNumber: string;
  addressComplement?: string;
  addressNeighborhood: string;
  addressCity: string;
  addressState: string;
  addressZipCode: string;
  addressReference?: string;
};

export type DashboardStats = {
  totalClients: number;
  totalAnamneses: number;
  pendingAppointments: number;
  todayAppointments: number;
  highRiskAnamneses: number;
  mediumRiskAnamneses: number;
};

export type AdminClientSummary = {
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
  birthDate: string | null;
  createdAt: string;
  updatedAt: string;
  anamnesis: Pick<AnamnesisRecord, "id" | "riskLevel" | "updatedAt"> | null;
  appointments: Array<Pick<AppointmentRecord, "id" | "scheduledDate" | "scheduledTime" | "status">>;
};

export type AdminClientDetail = UserProfile & {
  anamnesis: AnamnesisRecord | null;
  appointments: AppointmentRecord[];
  adminNotes: AdminNoteRecord[];
};

export type AdminAppointment = AppointmentRecord & {
  user: Pick<UserProfile, "id" | "name" | "email" | "phone">;
};

export type CreateAppointmentInput = {
  scheduledDate: string;
  scheduledTime: string;
  notes?: string;
  anamnesisConfirmed: boolean;
};

export type UpdateAppointmentStatusInput = {
  status: AppointmentStatus;
};

export type RiskFilter = RiskLevel | "ALL";
