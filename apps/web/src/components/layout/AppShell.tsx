"use client";

import { ReactNode } from "react";
import { Role } from "@massoterapia/shared";
import { LoadingState } from "@/components/ui";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

type AppShellProps = {
  children: ReactNode;
  requiredRole: Role;
};

export function AppShell({ children, requiredRole }: AppShellProps) {
  const { user, isLoading } = useProtectedRoute(requiredRole);

  if (isLoading || !user || user.role !== requiredRole) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-linen-50 p-6">
        <LoadingState label="Validando acesso seguro..." />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-linen-50/60 lg:flex">
      <Sidebar role={user.role} />
      <div className="min-w-0 flex-1">
        <Header role={user.role} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
