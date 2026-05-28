"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ClipboardList,
  FileHeart,
  Home,
  LayoutDashboard,
  UsersRound
} from "lucide-react";
import { Role } from "@massoterapia/shared";
import { cn } from "@/lib/cn";

const clientLinks = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/minha-ficha", label: "Minha ficha", icon: FileHeart },
  { href: "/agendar", label: "Agendar", icon: CalendarCheck },
  { href: "/meus-agendamentos", label: "Agendamentos", icon: ClipboardList }
];

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/clientes", label: "Clientes", icon: UsersRound },
  { href: "/admin/agendamentos", label: "Agendamentos", icon: CalendarCheck },
  { href: "/admin/fichas", label: "Fichas", icon: FileHeart }
];

export function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const links = role === Role.ADMIN ? adminLinks : clientLinks;

  return (
    <aside className="hidden min-h-screen w-72 border-r border-graphite-100 bg-white/85 px-4 py-5 backdrop-blur lg:flex lg:flex-col">
      <Link href={role === Role.ADMIN ? "/admin" : "/dashboard"} className="rounded-lg px-3 py-2">
        <span className="block text-lg font-semibold text-graphite-900">Massoterapia Care</span>
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-sage-700">Clinic platform</span>
      </Link>

      <nav className="mt-8 grid gap-1">
        {links.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition",
                active
                  ? "bg-sage-700 text-white shadow-control"
                  : "text-graphite-600 hover:bg-sage-50 hover:text-sage-800"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-lg border border-linen-200 bg-linen-50 p-4">
        <p className="text-sm font-semibold text-graphite-900">Atendimento seguro</p>
        <p className="mt-1 text-xs leading-5 text-graphite-500">
          Fichas, alertas clínicos e histórico centralizados para decisões mais cuidadosas.
        </p>
      </div>
    </aside>
  );
}
