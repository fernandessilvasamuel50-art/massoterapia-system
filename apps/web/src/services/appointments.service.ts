import { AppointmentRecord, AppointmentStatus } from "@massoterapia/shared";
import { AdminAppointment, CreateAppointmentInput } from "@/types/api";
import { apiFetch } from "./api";

export const appointmentsService = {
  create(input: CreateAppointmentInput) {
    return apiFetch<AppointmentRecord>("/appointments", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  getMine() {
    return apiFetch<AppointmentRecord[]>("/appointments/me");
  },

  getAdmin(filters?: { status?: AppointmentStatus | "ALL"; date?: string }) {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== "ALL") {
      params.set("status", filters.status);
    }
    if (filters?.date) {
      params.set("date", filters.date);
    }

    const query = params.toString();
    return apiFetch<AdminAppointment[]>(`/appointments/admin${query ? `?${query}` : ""}`);
  },

  updateStatus(id: string, status: AppointmentStatus) {
    return apiFetch<AdminAppointment>(`/appointments/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  },

  updateInternalNotes(id: string, internalNotes: string) {
    return apiFetch<AdminAppointment>(`/appointments/${id}/internal-notes`, {
      method: "PATCH",
      body: JSON.stringify({ internalNotes })
    });
  }
};
