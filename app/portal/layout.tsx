"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useReforsal } from "@/lib/context";
import { cn, formatARS } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Upload,
  Tag,
  ClipboardList,
  Bell,
  LogOut,
  Building2,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect } from "react";

const nav = [
  { href: "/portal", label: "Inicio", icon: LayoutDashboard },
  { href: "/portal/facturas", label: "Mis facturas", icon: FileText },
  { href: "/portal/comprobantes", label: "Comprobantes de pago", icon: Upload },
  { href: "/portal/convenios", label: "Convenios", icon: Tag },
  { href: "/portal/planes-pago", label: "Planes de pago", icon: ClipboardList },
];

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    obraSocialActivaId,
    obrasSociales,
    setRol,
    logout,
    getSaldoFinanciador,
    getNotificacionesObraSocial,
  } = useReforsal();

  const [showOsMenu, setShowOsMenu] = useState(false);

  // Default to OSEP if no OS active (for direct navigation in prototype)
  const osId = obraSocialActivaId ?? "os-osep";

  useEffect(() => {
    if (!obraSocialActivaId) {
      setRol("obra_social", "os-osep");
    }
  }, [obraSocialActivaId, setRol]);

  const obraSocial = obrasSociales.find((o) => o.id === osId);
  const saldo = obraSocial ? getSaldoFinanciador(osId) : null;
  const notifs = obraSocial ? getNotificacionesObraSocial(osId) : [];
  const noLeidas = notifs.filter((n) => !n.leida).length;

  if (!obraSocial) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      {/* Top bar */}
      <header className="bg-white border-b border-[var(--color-border)] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/portal" className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-md bg-[var(--color-primary)] flex items-center justify-center text-white font-bold">
              R
            </div>
            <div>
              <div className="font-semibold text-sm text-[var(--color-text)] leading-tight">
                Portal Financiadores
              </div>
              <div className="text-xs text-[var(--color-text-muted)] leading-tight">
                REFORSAL · Mendoza
              </div>
            </div>
          </Link>

          {/* Resumen del estado de cuenta siempre visible */}
          {saldo && (
            <div className="hidden md:flex items-center gap-6 text-sm">
              <div>
                <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                  Saldo total
                </div>
                <div className="font-semibold text-[var(--color-text)]">
                  {formatARS(saldo.saldoTotal)}
                </div>
              </div>
              {saldo.saldoVencido > 0 && (
                <div>
                  <div className="text-xs uppercase tracking-wider text-[var(--color-warning)]">
                    Vencido
                  </div>
                  <div className="font-semibold text-[var(--color-warning)]">
                    {formatARS(saldo.saldoVencido)}
                  </div>
                </div>
              )}
              {saldo.saldoEnMora > 0 && (
                <div>
                  <div className="text-xs uppercase tracking-wider text-[var(--color-danger)]">
                    En mora
                  </div>
                  <div className="font-semibold text-[var(--color-danger)]">
                    {formatARS(saldo.saldoEnMora)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Notificaciones + user */}
          <div className="flex items-center gap-2">
            <Link
              href="/portal/notificaciones"
              className="relative w-9 h-9 rounded-md hover:bg-[var(--color-neutral-light)] flex items-center justify-center text-[var(--color-text-muted)] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {noLeidas > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 bg-[var(--color-danger)] text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                  {noLeidas}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                onClick={() => setShowOsMenu(!showOsMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-[var(--color-neutral-light)] transition-colors"
              >
                <div className="w-8 h-8 rounded bg-[var(--color-info-light)] text-[var(--color-info)] flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-sm font-medium text-[var(--color-text)] leading-tight">
                    {obraSocial.nombreCorto}
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] leading-tight">
                    CUIT {obraSocial.cuit}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-[var(--color-text-muted)]" />
              </button>

              {showOsMenu && (
                <div className="absolute right-0 top-full mt-1 w-64 bg-white border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden z-20">
                  <div className="px-3 py-2 border-b border-[var(--color-border)]">
                    <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                      Cambiar de obra social (demo)
                    </div>
                  </div>
                  {obrasSociales.map((os) => (
                    <button
                      key={os.id}
                      onClick={() => {
                        setRol("obra_social", os.id);
                        setShowOsMenu(false);
                        router.refresh();
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 text-sm hover:bg-[var(--color-neutral-light)] transition-colors flex items-center justify-between",
                        os.id === osId &&
                          "bg-[var(--color-primary-light)] text-[var(--color-primary-hover)] font-medium",
                      )}
                    >
                      <span>{os.nombreCorto}</span>
                      <span className="text-xs text-[var(--color-text-muted)]">
                        {os.plazoPagoDias}d
                      </span>
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      logout();
                      router.push("/");
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-[var(--color-neutral-light)] transition-colors flex items-center gap-2 border-t border-[var(--color-border)] text-[var(--color-text-muted)]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Salir
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Nav */}
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex items-center gap-1 -mb-px">
            {nav.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/portal" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors",
                    active
                      ? "border-[var(--color-primary)] text-[var(--color-primary)] font-medium"
                      : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-border-strong)]",
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6">{children}</main>

      <footer className="border-t border-[var(--color-border)] bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 text-xs text-[var(--color-text-muted)]">
          REFORSAL · Ente de Recuperación de Fondos para el Fortalecimiento del Sistema de Salud de
          Mendoza · Portal de financiadores
        </div>
      </footer>
    </div>
  );
}
