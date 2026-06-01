"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useReforsal } from "@/lib/context";
import { Building2, Briefcase, ArrowRight, Info } from "lucide-react";
import { Card, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function Home() {
  const router = useRouter();
  const { obrasSociales, setRol } = useReforsal();
  const [seleccion, setSeleccion] = useState<"operador" | "obra_social" | null>(null);
  const [osSeleccionada, setOsSeleccionada] = useState<string>("os-osep");

  const handleIngresar = () => {
    if (seleccion === "operador") {
      setRol("operador");
      router.push("/operador");
    } else if (seleccion === "obra_social") {
      setRol("obra_social", osSeleccionada);
      router.push("/portal");
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="border-b border-[var(--color-border)] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[var(--color-primary)] flex items-center justify-center text-white font-bold">
              R
            </div>
            <div>
              <div className="font-semibold text-[var(--color-text)] leading-tight">
                REFORSAL
              </div>
              <div className="text-xs text-[var(--color-text-muted)] leading-tight">
                Sistema Integral de Gestión
              </div>
            </div>
          </div>
          <div className="text-xs text-[var(--color-text-muted)]">
            Prototipo conceptual · Datos de demostración
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-5xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-semibold text-[var(--color-text)] tracking-tight">
              Acceso al sistema
            </h1>
            <p className="text-lg text-[var(--color-text-muted)] mt-3 max-w-2xl mx-auto">
              Esta es una demostración funcional del Sistema Integral de Gestión del REFORSAL.
              Seleccione un rol para experimentar la plataforma desde esa perspectiva.
            </p>
          </div>

          {/* Role cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <button
              onClick={() => setSeleccion("operador")}
              className={cn(
                "text-left transition-all rounded-xl border-2 p-6 bg-white",
                seleccion === "operador"
                  ? "border-[var(--color-primary)] shadow-md ring-2 ring-[var(--color-primary)] ring-offset-2"
                  : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]",
              )}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary-hover)] flex items-center justify-center shrink-0">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-lg text-[var(--color-text)]">
                    Operador REFORSAL
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">
                    Acceso a los módulos internos del organismo: Facturación, Cuenta Corriente,
                    Conciliación bancaria y Dashboards de gestión.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {[
                      "Cuenta Corriente Única",
                      "Facturación",
                      "Conciliación",
                      "Dashboards",
                    ].map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2 py-0.5 rounded bg-[var(--color-neutral-light)] text-[var(--color-text-muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </button>

            <button
              onClick={() => setSeleccion("obra_social")}
              className={cn(
                "text-left transition-all rounded-xl border-2 p-6 bg-white",
                seleccion === "obra_social"
                  ? "border-[var(--color-primary)] shadow-md ring-2 ring-[var(--color-primary)] ring-offset-2"
                  : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]",
              )}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-[var(--color-info-light)] text-[var(--color-info)] flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-lg text-[var(--color-text)]">
                    Obra Social (Financiador)
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">
                    Portal externo para las obras sociales: consulta de estado de cuenta,
                    carga de comprobantes de pago, convenios y planes de pago.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {[
                      "Estado de cuenta",
                      "Carga de pagos",
                      "Convenios",
                      "Planes de pago",
                    ].map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2 py-0.5 rounded bg-[var(--color-neutral-light)] text-[var(--color-text-muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </button>
          </div>

          {seleccion === "obra_social" && (
            <Card className="mb-8 p-6">
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Ingresar como obra social
              </label>
              <p className="text-xs text-[var(--color-text-muted)] mb-4">
                En el sistema real, esta selección se realizaría mediante autenticación con
                credenciales propias de la obra social. Para la demostración, seleccione una.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {obrasSociales.map((os) => (
                  <button
                    key={os.id}
                    onClick={() => setOsSeleccionada(os.id)}
                    className={cn(
                      "text-left px-3 py-2 rounded-md border transition-colors",
                      osSeleccionada === os.id
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
                        : "border-[var(--color-border)] hover:border-[var(--color-border-strong)] bg-white",
                    )}
                  >
                    <div className="font-medium text-sm text-[var(--color-text)]">
                      {os.nombreCorto}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)] truncate">
                      Plazo {os.plazoPagoDias} días
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          )}

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-2 text-sm text-[var(--color-text-muted)] max-w-xl">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                Todos los datos son ficticios y residen en memoria. Las acciones (cargar
                comprobantes, emitir facturas, solicitar planes) son funcionales dentro de la
                sesión pero se reinician al recargar la página.
              </p>
            </div>
            <Button
              size="lg"
              onClick={handleIngresar}
              disabled={!seleccion}
              className="ml-auto"
            >
              Ingresar al sistema <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <div>Paroz Labs · Prototipo para REFORSAL — Ministerio de Salud de Mendoza</div>
          <div>Junio 2026</div>
        </div>
      </footer>
    </main>
  );
}
