import { AnamnesisPayload, AnamnesisRecord } from "@massoterapia/shared";
import { apiFetch } from "./api";

export const anamnesisService = {
  getMine() {
    return apiFetch<AnamnesisRecord | null>("/anamnesis/me");
  },

  create(input: AnamnesisPayload) {
    return apiFetch<AnamnesisRecord>("/anamnesis", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  updateMine(input: AnamnesisPayload) {
    return apiFetch<AnamnesisRecord>("/anamnesis/me", {
      method: "PUT",
      body: JSON.stringify(input)
    });
  },

  getForAdmin(userId: string) {
    return apiFetch<AnamnesisRecord>(`/anamnesis/${userId}/admin`);
  }
};
