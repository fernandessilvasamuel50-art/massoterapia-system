import { AdminClientDetail, AdminClientSummary, DashboardStats } from "@/types/api";
import { AdminNoteRecord } from "@massoterapia/shared";
import { apiFetch } from "./api";

export const adminService = {
  dashboard() {
    return apiFetch<DashboardStats>("/admin/dashboard");
  },

  clients(search?: string) {
    const params = new URLSearchParams();
    if (search?.trim()) {
      params.set("search", search.trim());
    }

    const query = params.toString();
    return apiFetch<AdminClientSummary[]>(`/admin/clients${query ? `?${query}` : ""}`);
  },

  clientDetail(id: string) {
    return apiFetch<AdminClientDetail>(`/admin/clients/${id}`);
  },

  createClientNote(id: string, note: string) {
    return apiFetch<AdminNoteRecord>(`/admin/clients/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ note })
    });
  },

  clientNotes(id: string) {
    return apiFetch<AdminNoteRecord[]>(`/admin/clients/${id}/notes`);
  }
};
