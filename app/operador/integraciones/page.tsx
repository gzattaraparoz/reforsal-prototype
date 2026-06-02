"use client";

import { useMemo, useState } from "react";
import { useReforsal } from "@/lib/context";
import { formatDateTime } from "@/lib/utils";
import {
  PageHeader,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Stat,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Badge,
  Input,
  Select,
} from "@/components/ui";
import {
  SistemaBadge,
  DireccionIcon,
  ResultadoIcon,
  MensajeIntegracionDialog,
} from "@/components/mensaje-integracion";
import {
  Activity,
  CheckCircle2,
  XCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  AlertCircle,
  Filter,
} from "lucide-react";
import type {
  MensajeIntegracion,
  SistemaExterno,
  DireccionIntegracion,
  ResultadoIntegracion,
} from "@/lib/types";

export default function BitacoraIntegracionesPage() {
  const { getMensajesIntegracion } = useReforsal();
  const mensajes = getMensajesIntegracion();

  const [filtroSistema, setFiltroSistema] = useState<SistemaExterno | "todos">("todos");
  const [filtroDireccion, setFiltroDireccion] = useState<DireccionIntegracion | "todos">("todos");
  const [filtroResultado, setFiltroResultado] = useState<ResultadoIntegracion | "todos">("todos");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<MensajeIntegracion | null>(null);

  const filtered = useMemo(() => {
    return mensajes
      .filter((m) => filtroSistema === "todos" || m.sistema === filtroSistema)
      .filter((m) => filtroDireccion === "todos" || m.direccion === filtroDireccion)
      .filter((m) => filtroResultado === "todos" || m.resultado === filtroResultado)
      .filter((m) => {
        if (search === "") return true;
        const s = search.toLowerCase();
        return (
          m.operacion.toLowerCase().includes(s) ||
          m.entidadLabel?.toLowerCase().includes(s) ||
          m.payload.toLowerCase().includes(s)
        );
      });
  }, [mensajes, filtroSistema, filtroDireccion, filtroResultado, search]);

  const stats = useMemo(() => {
    const total = mensajes.length;
    const ok = mensajes.filter((m) => m.resultado === "ok").length;
    const errores = mensajes.filter((m) => m.resultado === "error").length;
    const entradas = mensajes.filter((m) => m.direccion === "entrada").length;
    const salidas = mensajes.filter((m) => m.direccion === "salida").length;
    return { total, ok, errores, entradas, salidas };
  }, [mensajes]);

  const erroresList = mensajes.filter((m) => m.resultado === "error");

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Bitácora de integraciones"
        description="Registro completo de mensajes intercambiados con sistemas externos (HSI, SIDICO, ARCA, Interbanking, GDE, bancos). Cada payload queda accesible para auditoría, debug y reproceso."
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Stat
          label="Total mensajes"
          value={String(stats.total)}
          hint="En los últimos 30 días"
          icon={<Activity className="w-5 h-5" />}
          tone="primary"
        />
        <Stat
          label="Exitosos"
          value={String(stats.ok)}
          hint={`${Math.round((stats.ok / Math.max(stats.total, 1)) * 100)}% de éxito`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="success"
        />
        <Stat
          label="Con errores"
          value={String(stats.errores)}
          hint="Bandeja de revisión"
          icon={<XCircle className="w-5 h-5" />}
          tone={stats.errores > 0 ? "danger" : "default"}
        />
        <Stat
          label="Entrantes"
          value={String(stats.entradas)}
          hint="Recibidos de sistemas externos"
          icon={<ArrowDownLeft className="w-5 h-5" />}
        />
        <Stat
          label="Salientes"
          value={String(stats.salidas)}
          hint="Enviados a sistemas externos"
          icon={<ArrowUpRight className="w-5 h-5" />}
        />
      </div>

      {erroresList.length > 0 && (
        <Card className="mb-6 border-[var(--color-danger)]/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[var(--color-danger)]">
              <AlertCircle className="w-4 h-4" />
              Bandeja de errores ({erroresList.length})
            </CardTitle>
            <CardDescription>
              Mensajes que fallaron procesamiento (archivos corruptos, schemas inválidos, rechazos
              del sistema externo). Disponibles para revisión, corrección y reproceso.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-[var(--color-border)]">
              {erroresList.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setOpen(m)}
                  className="w-full text-left px-4 py-3 hover:bg-[var(--color-danger-light)]/30 transition-colors flex items-start gap-3"
                >
                  <XCircle className="w-4 h-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <SistemaBadge sistema={m.sistema} />
                      <DireccionIcon direccion={m.direccion} />
                      <span className="text-xs text-[var(--color-text-muted)]">
                        {formatDateTime(m.fecha)}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-[var(--color-text)]">
                      {m.operacion}
                    </div>
                    {m.errorMensaje && (
                      <div className="text-xs text-[var(--color-danger)] mt-1 italic">
                        {m.errorMensaje}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-[var(--color-text-subtle)] uppercase font-medium shrink-0">
                    {m.formato}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Registro completo</CardTitle>
              <CardDescription>
                {filtered.length} de {mensajes.length} mensajes. Click en una fila para ver el
                payload completo.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Select
                value={filtroSistema}
                onChange={(e) =>
                  setFiltroSistema(e.target.value as SistemaExterno | "todos")
                }
                className="w-40"
              >
                <option value="todos">Todos los sistemas</option>
                <option value="hsi">HSI</option>
                <option value="arca">ARCA</option>
                <option value="sidico">SIDICO</option>
                <option value="interbanking">Interbanking</option>
                <option value="gde">GDE</option>
                <option value="banco_nacion">Banco Nación</option>
                <option value="banco_supervielle">Banco Supervielle</option>
              </Select>
              <Select
                value={filtroDireccion}
                onChange={(e) =>
                  setFiltroDireccion(e.target.value as DireccionIntegracion | "todos")
                }
                className="w-36"
              >
                <option value="todos">Toda dirección</option>
                <option value="entrada">Entrantes</option>
                <option value="salida">Salientes</option>
              </Select>
              <Select
                value={filtroResultado}
                onChange={(e) =>
                  setFiltroResultado(e.target.value as ResultadoIntegracion | "todos")
                }
                className="w-32"
              >
                <option value="todos">Todo estado</option>
                <option value="ok">Exitosos</option>
                <option value="error">Con error</option>
                <option value="pendiente">Pendientes</option>
              </Select>
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                <Input
                  placeholder="Buscar en operación o payload..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--color-text-muted)]">
              No se encontraron mensajes con los filtros actuales.
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH className="w-8"></TH>
                  <TH>Fecha</TH>
                  <TH>Sistema</TH>
                  <TH>Operación</TH>
                  <TH>Dirección</TH>
                  <TH>Entidad relacionada</TH>
                  <TH>Formato</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((m) => (
                  <TR key={m.id} onClick={() => setOpen(m)}>
                    <TD>
                      <ResultadoIcon resultado={m.resultado} />
                    </TD>
                    <TD className="text-xs text-[var(--color-text-muted)] whitespace-nowrap">
                      {formatDateTime(m.fecha)}
                    </TD>
                    <TD>
                      <SistemaBadge sistema={m.sistema} />
                    </TD>
                    <TD>
                      <div className="text-sm">{m.operacion}</div>
                      {m.errorMensaje && (
                        <div className="text-xs text-[var(--color-danger)] italic mt-0.5 max-w-md truncate">
                          {m.errorMensaje}
                        </div>
                      )}
                    </TD>
                    <TD>
                      <DireccionIcon direccion={m.direccion} />
                    </TD>
                    <TD className="text-sm text-[var(--color-text-muted)]">
                      {m.entidadLabel ?? "—"}
                    </TD>
                    <TD>
                      <span className="text-xs uppercase font-mono text-[var(--color-text-subtle)]">
                        {m.formato}
                      </span>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <MensajeIntegracionDialog
        mensaje={open}
        open={open !== null}
        onOpenChange={(o) => !o && setOpen(null)}
      />
    </div>
  );
}
