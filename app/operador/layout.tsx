"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  FileText,
  Banknote,
  Gavel,
  Scale,
  ShoppingCart,
  LogOut,
  Bell,
  Activity,
} from "lucide-react";
import { useReforsal } from "@/lib/context";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

const nav = [
  { href: "/operador", label: "Dashboard", icon: LayoutDashboard },
  { href: "/operador/cuenta-corriente", label: "Cuenta Corriente", icon: Wallet },
  { href: "/operador/facturacion", label: "Facturación", icon: FileText },
  { href: "/operador/conciliacion", label: "Conciliación bancaria", icon: Banknote },
  { href: "/operador/integraciones", label: "Bitácora de integraciones", icon: Activity },
  { href: "/operador/cobros", label: "Gestión de Cobros", icon: Gavel, disabled: true },
  { href: "/operador/legal", label: "Asesoría Letrada", icon: Scale, disabled: true },
];

export default function OperadorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { rolActivo, logout } = useReforsal();

  useEffect(() => {
    if (rolActivo === null) {
      // Allow direct navigation in prototype (no real auth)
    }
  }, [rolActivo, router]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[var(--color-border)] flex flex-col shrink-0">
        <div className="p-4 border-b border-[var(--color-border)]">
          <Link href="/operador" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm">
              R
            </div>
            <div>
              <div className="font-semibold text-sm text-[var(--color-text)] leading-tight">
                REFORSAL
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] leading-tight">
                Operador interno
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {nav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/operador" && pathname.startsWith(item.href));
            const Icon = item.icon;

            if (item.disabled) {
              return (
                <div
                  key={item.href}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-[var(--color-text-subtle)] cursor-not-allowed"
                  title="Disponible en fases siguientes"
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  <span className="ml-auto text-[10px] uppercase tracking-wider">F2/F3</span>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors",
                  active
                    ? "bg-[var(--color-primary-light)] text-[var(--color-primary-hover)] font-medium"
                    : "text-[var(--color-text)] hover:bg-[var(--color-neutral-light)]",
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--color-border)] space-y-1">
          <div className="flex items-center gap-2.5 px-3 py-2 text-sm">
            <div className="w-7 h-7 rounded-full bg-[var(--color-neutral-light)] flex items-center justify-center text-xs font-semibold text-[var(--color-text-muted)]">
              MG
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-[var(--color-text)] truncate">
                M. González
              </div>
              <div className="text-xs text-[var(--color-text-muted)] truncate">Tesorería</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-[var(--color-text-muted)] hover:bg-[var(--color-neutral-light)] hover:text-[var(--color-text)] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Salir</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-[var(--color-border)] flex items-center justify-between px-6">
          <div className="text-sm text-[var(--color-text-muted)]">
            <span className="text-[var(--color-text)] font-medium">Ente de Recuperación de Fondos</span>
            <span className="mx-2">·</span>
            <span>Ministerio de Salud de Mendoza</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-md hover:bg-[var(--color-neutral-light)] flex items-center justify-center text-[var(--color-text-muted)] transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--color-warning)] rounded-full" />
            </button>
            <div className="text-xs text-[var(--color-text-muted)] border-l border-[var(--color-border)] pl-3">
              <div className="text-[var(--color-text)] font-medium">Junio 2026</div>
              <div>Operador</div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
