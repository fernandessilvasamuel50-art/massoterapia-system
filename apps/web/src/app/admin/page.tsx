"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, ClipboardCheck, FileWarning, UsersRound } from "lucide-react";
import { Role } from "@massoterapia/shared";
import { StatCard } from "@/components/admin";
import { AppShell } from "@/components/layout";
import { Alert, Card, CardContent, LoadingState, PageHeader } from "@/components/ui";
import { adminService } from "@/services/admin.service";
import { DashboardStats } from "@/types/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setStats(await adminService.dashboard());
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Não foi possível carregar o dashboard.");
      } finally {
        setIsLoading(false);
      }
    }

    void load();
  }, []);

  return (
    <AppShell requiredRole={Role.ADMIN}>
      <div className="grid gap-6">
        <PageHeader
          title="Painel administrativo"
          description="Visão executiva dos clientes, fichas de risco e agendamentos que exigem atenção."
        />
        {error ? <Alert variant="danger">{error}</Alert> : null}
        {isLoading || !stats ? (
          <LoadingState />
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <StatCard title="Clientes cadastrados" value={stats.totalClients} icon={UsersRound} />
              <StatCard title="Fichas preenchidas" value={stats.totalAnamneses} icon={ClipboardCheck} accent="linen" />
              <StatCard title="Pendentes" value={stats.pendingAppointments} icon={CalendarClock} accent="amber" />
              <StatCard title="Agendamentos de hoje" value={stats.todayAppointments} icon={CalendarClock} />
              <StatCard title="Risco alto" value={stats.highRiskAnamneses} icon={FileWarning} accent="red" />
              <StatCard title="Risco médio" value={stats.mediumRiskAnamneses} icon={FileWarning} accent="amber" />
            </div>

            <Card>
              <CardContent className="grid gap-4 md:grid-cols-3">
                <AdminShortcut href="/admin/clientes" title="Clientes" description="Buscar perfis, fichas e histórico." />
                <AdminShortcut href="/admin/agendamentos" title="Agendamentos" description="Filtrar, confirmar e registrar observações." />
                <AdminShortcut href="/admin/fichas" title="Fichas clínicas" description="Auditar riscos e contraindicações." />
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}

function AdminShortcut({ href, title, description }: { href: string; title: string; description: string }) {
  return (
    <Link href={href} className="rounded-lg border border-graphite-100 bg-graphite-50/70 p-4 transition hover:border-sage-200 hover:bg-sage-50">
      <p className="font-semibold text-graphite-900">{title}</p>
      <p className="mt-1 text-sm leading-6 text-graphite-500">{description}</p>
    </Link>
  );
}
