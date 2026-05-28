"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "@/services/auth.service";
import { clearStoredToken, getStoredToken, setStoredToken } from "@/services/api";
import { AuthResponse, LoginInput, RegisterInput } from "@/types/api";
import { UserProfile } from "@massoterapia/shared";

type AuthContextValue = {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<AuthResponse>;
  register: (input: RegisterInput) => Promise<AuthResponse>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = getStoredToken();
    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    try {
      setToken(storedToken);
      const profile = await authService.me();
      setUser(profile);
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const persistAuth = useCallback((response: AuthResponse) => {
    setStoredToken(response.accessToken);
    setToken(response.accessToken);
    setUser(response.user);
    return response;
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const response = await authService.login(input);
      return persistAuth(response);
    },
    [persistAuth]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const response = await authService.register(input);
      return persistAuth(response);
    },
    [persistAuth]
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, isLoading, login, register, logout, refreshUser }),
    [user, token, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }

  return context;
}
