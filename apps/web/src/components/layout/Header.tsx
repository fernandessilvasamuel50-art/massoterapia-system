"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck, ClipboardList, FileHeart, Home, LayoutDashboard, LogOut, Menu, UsersRound } from "lucide-react";
import { Role } from "@massoterapia/shared";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useAuth } from "@/hooks/useAuth";

const clientLinks = [
  { href: "/dashboard", label: "Início", icon: Home },
  { href: "/minha-ficha", label: "Ficha", icon: FileHeart },
  { href: "/agendar", label: "Agendar", icon: CalendarCheck },
  { href: "/meus-agendamentos", label: "Agenda", icon: ClipboardList }
];

const adminLinks = [
  { href: "/admin", label: "Início", icon: LayoutDashboard },
  { href: "/admin/clientes", label: "Clientes", icon: UsersRound },
  { href: "/admin/agendamentos", label: "Agenda", icon: CalendarCheck },
  { href: "/admin/fichas", label: "Fichas", icon: FileHeart }
];

export function Header({ role }: { role: Role }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const links = role === Role.ADMIN ? adminLinks : clientLinks;

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-graphite-100 bg-white/88 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sage-700 text-white lg:hidden">
            <Menu className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-graphite-900">{user?.name}</p>
            <p className="truncate text-xs text-graphite-500">{user?.email}</p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 md:flex lg:hidden">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold",
                  active ? "bg-sage-50 text-sage-800" : "text-graphite-500 hover:bg-graphite-50"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Button variant="ghost" size="icon" icon={<LogOut className="h-4 w-4" />} onClick={handleLogout}>
          Sair
        </Button>
      </div>

      <nav className="flex gap-2 overflow-x-auto border-t border-graphite-100 px-4 py-2 md:hidden">
        {links.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-semibold",
                active ? "bg-sage-700 text-white" : "bg-white text-graphite-600"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
