"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Role } from "@massoterapia/shared";
import { useAuth } from "./useAuth";

export function useProtectedRoute(requiredRole?: Role) {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (auth.isLoading) {
      return;
    }

    if (!auth.user) {
      router.replace("/login");
      return;
    }

    if (requiredRole && auth.user.role !== requiredRole) {
      router.replace(auth.user.role === Role.ADMIN ? "/admin" : "/dashboard");
    }
  }, [auth.isLoading, auth.user, requiredRole, router]);

  return auth;
}
