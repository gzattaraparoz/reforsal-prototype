"use client";

import { use, useMemo, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, formatDateTime } from "@/lib/utils";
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
  EstadoEncuentroBadge,
  Button,
  Input,
  Select,
} from "@/components/ui";
import {
  ChevronLeft,
  FileText,
  Building2,
  Hospital,
  Send,
  CheckCircle2,
  ExternalLink,
  Calendar,
  Search,
  Activity,
} from "lucide-react";
import type { EstadoEncuentro } from "@/lib/types";
import { PreviewEmisionDialog } from "@/components/preview-emision-dialog";
import { MensajesIntegracionLista } from "@/components/mensaje-integracion";

const estadoHSILabels = {
  creado: { label: "Recién creado", tone: "neutral" as const },
  auditado: { label: "En auditoría", tone: "warning" as const },
  validado: { label: "Validado", tone: "info" as const },
  facturado: { label: "Facturado", tone: "success" as const },
};

export default function RemitoDetalle({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    getRemito,
    getEncuentrosForRemito,
    getObraSocial,
    getEfector,
    emitirFacturaDesdeRemito,
    getMensajesParaRemito,
  } = useReforsal();

  const remito = getRemito(id);
  if (!remito) return notFound();

  const os = getObraSocial(remito.obraSocialId);
  const efector = getEfector(remito.efectorId);
  const encuentros = getEncuentrosForRemito(remito.id);
  const mensajesIntegracion = getMensajesParaRemito(remito.id);
  const estadoConfig = estadoHSILabels[remito.estadoHSI];

  const [filtroEstado, setFiltroEstado] = useState<EstadoEncuentro | "todos">("todos");
  const [search, setSearch] = useState("");
  const [emitido, setEmitido] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const filtered = useMemo(() => {
    return encuentros
      .filter((e) => filtroEstado === "todos" || e.estado === filtroEstado)
      .filter(
        (e) =>
          search === "" ||
          e.pacienteNombre.toLowerCase().includes(search.toLowerCase()) ||
          e.pacienteDni.includes(search) ||
          e.prestacion.toLowerCase().includes(search.toLowerCase()) ||
          e.codigoNomenclador.includes(search),
      )
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }, [encuentros, filtroEstado, search]);

  const estadoCounts = useMemo(() => {
    const counts = new Map<EstadoEncuentro, number>();
    encuentros.forEach((e) => counts.set(e.estado, (counts.get(e.estado) ?? 0) + 1));
    return counts;
  }, [encuentros]);

  const montoFacturable = encuentros
    .filter((e) => e.estado === "validado")
    .reduce((s, e) => s + e.monto, 0);
  const montoAjustado = encuentros
    .filter((e) => e.estado === "ajustado")
    .reduce((s, e) => s + e.monto, 0);
  const montoExcluido = encuentros
    .filter((e) => e.estado === "rechazado" || e.estado === "excluido")
    .reduce((s, e) => s + e.monto, 0);

  const handleConfirmEmision = () => {
    emitirFacturaDesdeRemito(remito.id);
    setEmitido(true);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Link
        href="/operador/facturacion"
        className="inline-flex items-center gap-1 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-4"
      >
        <ChevronLeft className="w-4 h-4" />
        Facturación
      </Link>

      <PageHeader
        title={`Remito ${remito.numero}`}
        description={`${remito.periodo} · Origen HSI · ${encuentros.length} encuentros cargados`}
        actions={
          remito.estadoHSI === "validado" && !emitido ? (
            <Button onClick={() => setShowPreview(true)}>
              <Send className="w-4 h-4" />
              Emitir factura
            </Button>
          ) : remito.estadoHSI === "facturado" || emitido ? (
            <Button variant="outline" disabled>
              <CheckCircle2 className="w-4 h-4" />
              Facturado
            </Button>
          ) : null
        }
      />

      {emitido && (
        <div className="mb-6 p-4 rounded-md bg-[var(--color-success-light)] border border-[var(--color-success)]/20 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[var(--color-success)]" />
          <span className="text-sm text-[var(--color-success)]">
            Factura emitida correctamente vía ARCA. Remito vinculado en HSI.
          </span>
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        <Badge tone={estadoConfig.tone}>{estadoConfig.label}</Badge>
        <span className="text-sm text-[var(--color-text-muted)]">
          Creado el {formatDate(remito.fechaCreacion)}
          {remito.fechaValidacion && ` · Validado el ${formatDate(remito.fechaValidacion)}`}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Encuentros"
          value={String(encuentros.length)}
          hint={`${estadoCounts.get("validado") ?? 0} validados`}
          icon={<FileText className="w-5 h-5" />}
        />
        <Stat
          label="Monto facturable"
          value={formatARS(montoFacturable)}
          hint="Encuentros validados"
          tone="success"
        />
        <Stat
          label="Ajustes auditoría"
          value={formatARS(montoAjustado)}
          hint={`${estadoCounts.get("ajustado") ?? 0} encuentros ajustados`}
          tone={montoAjustado > 0 ? "warning" : "default"}
        />
        <Stat
          label="Excluido"
          value={formatARS(montoExcluido)}
          hint={`${(estadoCounts.get("rechazado") ?? 0) + (estadoCounts.get("excluido") ?? 0)} encuentros`}
          tone={montoExcluido > 0 ? "danger" : "default"}
        />
      </div>

      {/* Info del remito */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="text-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
              <Hospital className="w-3.5 h-3.5" />
              Efector
            </div>
            <div className="font-medium text-[var(--color-text)]">{efector?.nombre}</div>
            <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
              CUC {efector?.cuc} · RNAS {efector?.rnas}
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">{efector?.departamento}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="text-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
              <Building2 className="w-3.5 h-3.5" />
              Financiador
            </div>
            <div className="font-medium text-[var(--color-text)]">{os?.nombre}</div>
            <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
              {os?.cuit} · Plazo {os?.plazoPagoDias} días
            </div>
            {os && (
              <Link
                href={`/operador/cuenta-corriente/${os.id}`}
                className="text-xs text-[var(--color-primary)] hover:underline mt-2 inline-flex items-center gap-0.5"
              >
                Ver cuenta corriente <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="text-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
              <Calendar className="w-3.5 h-3.5" />
              Trazabilidad HSI
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Carga inicial</span>
                <span className="text-xs">{formatDate(remito.fechaCreacion)}</span>
              </div>
              {remito.fechaValidacion && (
                <div className="flex justify-between">
                  <span className="text-xs text-[var(--color-text-muted)]">Validación</span>
                  <span className="text-xs">{formatDate(remito.fechaValidacion)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Estado actual</span>
                <Badge tone={estadoConfig.tone} className="text-[10px]">
                  {estadoConfig.label}
                </Badge>
              </div>
              {remito.facturaId && (
                <div className="flex justify-between">
                  <span className="text-xs text-[var(--color-text-muted)]">Factura</span>
                  <Link
                    href={`/operador/facturas/${remito.facturaId}`}
                    className="text-xs text-[var(--color-primary)] hover:underline font-mono"
                  >
                    {remito.facturaId}
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Encuentros */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Encuentros del remito</CardTitle>
              <CardDescription>
                Detalle de prestaciones cargadas por el efector y su estado de auditoría por parte del financiador.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value as EstadoEncuentro | "todos")}
                className="w-48"
              >
                <option value="todos">Todos ({encuentros.length})</option>
                <option value="cargado">Cargados ({estadoCounts.get("cargado") ?? 0})</option>
                <option value="auditado">Auditados ({estadoCounts.get("auditado") ?? 0})</option>
                <option value="validado">Validados ({estadoCounts.get("validado") ?? 0})</option>
                <option value="ajustado">Ajustados ({estadoCounts.get("ajustado") ?? 0})</option>
                <option value="rechazado">Rechazados ({estadoCounts.get("rechazado") ?? 0})</option>
                <option value="excluido">Excluidos ({estadoCounts.get("excluido") ?? 0})</option>
              </Select>
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                <Input
                  placeholder="Paciente, DNI o prestación..."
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
              No se encontraron encuentros con los filtros actuales.
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Fecha</TH>
                  <TH>Paciente</TH>
                  <TH>Prestación</TH>
                  <TH>Código</TH>
                  <TH>Profesional</TH>
                  <TH align="right">Monto</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((e) => (
                  <TR key={e.id}>
                    <TD className="text-sm">{formatDate(e.fecha)}</TD>
                    <TD>
                      <div className="text-sm">{e.pacienteNombre}</div>
                      <div className="text-xs text-[var(--color-text-muted)] font-mono">
                        DNI {e.pacienteDni}
                      </div>
                    </TD>
                    <TD>
                      <div className="text-sm">{e.prestacion}</div>
                      {e.observacionAuditoria && (
                        <div className="text-xs text-[var(--color-warning)] italic mt-0.5">
                          {e.observacionAuditoria}
                        </div>
                      )}
                    </TD>
                    <TD className="font-mono text-xs">{e.codigoNomenclador}</TD>
                    <TD className="text-sm">{e.profesional}</TD>
                    <TD align="right" className="font-medium text-sm">
                      {formatARS(e.monto)}
                    </TD>
                    <TD>
                      <EstadoEncuentroBadge estado={e.estado} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Origen HSI y trazabilidad
          </CardTitle>
          <CardDescription>
            Mensajes intercambiados con HSI relacionados a este remito (recepción del archivo
            original, validación). Click en cada uno para ver el payload completo.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <MensajesIntegracionLista
            mensajes={mensajesIntegracion}
            emptyText="Este remito no registra mensajes de integración."
          />
        </CardContent>
      </Card>

      <PreviewEmisionDialog
        remitoId={remito.id}
        open={showPreview}
        onOpenChange={setShowPreview}
        onConfirm={handleConfirmEmision}
      />
    </div>
  );
}
