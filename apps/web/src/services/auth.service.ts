import { AuthResponse, LoginInput, RegisterInput } from "@/types/api";
import { UserProfile } from "@massoterapia/shared";
import { apiFetch } from "./api";

export const authService = {
  register(input: RegisterInput) {
    return apiFetch<AuthResponse>("/auth/register", {
      method: "POST",
      auth: false,
      body: JSON.stringify(input)
    });
  },

  login(input: LoginInput) {
    return apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      auth: false,
      body: JSON.stringify(input)
    });
  },

  me() {
    return apiFetch<UserProfile>("/auth/me");
  }
};
