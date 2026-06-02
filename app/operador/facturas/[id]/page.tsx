"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, formatDateTime, daysFromNow } from "@/lib/utils";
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
  EstadoFacturaBadge,
  Button,
} from "@/components/ui";
import {
  ChevronLeft,
  FileText,
  Download,
  Building2,
  Hospital,
  Calendar,
  DollarSign,
  Receipt,
  History,
  Banknote,
  Activity,
} from "lucide-react";
import { MensajesIntegracionLista } from "@/components/mensaje-integracion";

const estadoLabels: Record<string, string> = {
  emitida: "Emitida",
  vencida: "Vencida",
  pagada: "Pagada",
  parcialmente_pagada: "Pago parcial",
  en_acuerdo: "En acuerdo",
  en_boleta_deuda: "Boleta de deuda",
  en_proceso_judicial: "Proceso judicial",
  en_embargo: "Embargo",
  en_concurso_preventivo: "Concurso preventivo",
};

export default function FacturaDetalle({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getFactura, getObraSocial, getEfector, comprobantes, getMensajesParaFactura } =
    useReforsal();

  const factura = getFactura(id);
  if (!factura) return notFound();

  const os = getObraSocial(factura.obraSocialId);
  const efector = getEfector(factura.efectorId);
  const mensajesIntegracion = getMensajesParaFactura(factura.id);
  const dias = daysFromNow(factura.fechaVencimiento);
  const totalNC = factura.notasCredito.reduce((s, x) => s + x.monto, 0);
  const totalND = factura.notasDebito.reduce((s, x) => s + x.monto, 0);
  const totalPagado = factura.pagosImputados.reduce((s, x) => s + x.monto, 0);

  return (
    <div className="max-w-6xl mx-auto">
      <Link
        href={`/operador/cuenta-corriente/${factura.obraSocialId}`}
        className="inline-flex items-center gap-1 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-4"
      >
        <ChevronLeft className="w-4 h-4" />
        {os?.nombreCorto} · Cuenta corriente
      </Link>

      <PageHeader
        title={`Factura ${factura.numero}`}
        description={`Emitida el ${formatDate(factura.fechaEmision)} · Período ${factura.periodo}`}
        actions={
          <>
            <Button variant="outline">
              <Download className="w-4 h-4" /> PDF
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4" /> XML AFIP
            </Button>
          </>
        }
      />

      <div className="flex items-center gap-3 mb-6">
        <EstadoFacturaBadge estado={factura.estado} />
        <span className="text-sm text-[var(--color-text-muted)]">
          Vence {formatDate(factura.fechaVencimiento)}
          {factura.estado === "emitida" && dias >= 0 && ` (en ${dias} días)`}
          {factura.estado === "vencida" && ` (hace ${Math.abs(dias)} días)`}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Monto original"
          value={formatARS(factura.montoOriginal)}
          hint={`Período ${factura.periodo}`}
          icon={<DollarSign className="w-5 h-5" />}
        />
        <Stat
          label="Saldo actual"
          value={formatARS(factura.saldoActual)}
          hint={factura.saldoActual === 0 ? "Cancelada" : "Pendiente de cobro"}
          tone={factura.saldoActual === 0 ? "success" : "primary"}
        />
        <Stat
          label="Notas de crédito"
          value={formatARS(totalNC)}
          hint={`${factura.notasCredito.length} NC vinculadas`}
          tone="default"
        />
        <Stat
          label="Notas de débito"
          value={formatARS(totalND)}
          hint={`${factura.notasDebito.length} ND vinculadas`}
          tone="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Información principal */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Datos de la factura</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
                  Número de factura
                </dt>
                <dd className="font-mono">{factura.numero}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
                  Remito vinculado (HSI)
                </dt>
                <dd className="font-mono">{factura.remitoNumero}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
                  Fecha de emisión
                </dt>
                <dd>{formatDate(factura.fechaEmision)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
                  Fecha de vencimiento
                </dt>
                <dd>{formatDate(factura.fechaVencimiento)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
                  Estado actual
                </dt>
                <dd>
                  <Badge tone="info">{estadoLabels[factura.estado]}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
                  Período facturado
                </dt>
                <dd>{factura.periodo}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Financiador + Efector */}
        <div className="space-y-4">
          <Card>
            <CardContent className="text-sm">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
                <Building2 className="w-3.5 h-3.5" />
                Financiador
              </div>
              <div className="font-medium text-[var(--color-text)]">{os?.nombreCorto}</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                {os?.cuit}
              </div>
              <Link
                href={`/operador/cuenta-corriente/${factura.obraSocialId}`}
                className="text-xs text-[var(--color-primary)] hover:underline mt-2 inline-block"
              >
                Ver cuenta corriente →
              </Link>
            </CardContent>
          </Card>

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
              <div className="text-xs text-[var(--color-text-muted)]">
                {efector?.departamento}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Notas de crédito y débito */}
      {(factura.notasCredito.length > 0 || factura.notasDebito.length > 0) && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              Notas vinculadas
            </CardTitle>
            <CardDescription>
              Notas de crédito y débito asociadas a esta factura.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <THead>
                <TR>
                  <TH>Tipo</TH>
                  <TH>Número</TH>
                  <TH>Fecha</TH>
                  <TH>Motivo</TH>
                  <TH align="right">Monto</TH>
                </TR>
              </THead>
              <TBody>
                {factura.notasCredito.map((nc) => (
                  <TR key={nc.id}>
                    <TD>
                      <Badge tone="info">NC</Badge>
                    </TD>
                    <TD className="font-mono text-xs">{nc.numero}</TD>
                    <TD className="text-sm">{formatDate(nc.fecha)}</TD>
                    <TD className="text-sm">{nc.motivo}</TD>
                    <TD align="right" className="text-sm text-[var(--color-success)] font-medium">
                      -{formatARS(nc.monto)}
                    </TD>
                  </TR>
                ))}
                {factura.notasDebito.map((nd) => (
                  <TR key={nd.id}>
                    <TD>
                      <Badge tone="warning">ND</Badge>
                    </TD>
                    <TD className="font-mono text-xs">{nd.numero}</TD>
                    <TD className="text-sm">{formatDate(nd.fecha)}</TD>
                    <TD className="text-sm">{nd.motivo}</TD>
                    <TD align="right" className="text-sm text-[var(--color-warning)] font-medium">
                      +{formatARS(nd.monto)}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Pagos imputados */}
      {factura.pagosImputados.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="w-4 h-4" />
              Pagos imputados ({factura.pagosImputados.length})
            </CardTitle>
            <CardDescription>
              Comprobantes de pago aplicados a esta factura. Total: {formatARS(totalPagado)}.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <THead>
                <TR>
                  <TH>Comprobante</TH>
                  <TH>Fecha</TH>
                  <TH align="right">Monto imputado</TH>
                </TR>
              </THead>
              <TBody>
                {factura.pagosImputados.map((p, i) => (
                  <TR key={i}>
                    <TD className="font-mono text-xs">{p.comprobanteId}</TD>
                    <TD className="text-sm">{formatDate(p.fecha)}</TD>
                    <TD align="right" className="font-medium text-sm">
                      {formatARS(p.monto)}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Historial de estados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-4 h-4" />
            Historial de estados
          </CardTitle>
          <CardDescription>
            Registro auditable de todos los cambios de estado de esta factura.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...factura.historialEstados].reverse().map((h, i) => (
              <div key={i} className="flex gap-4">
                <div className="shrink-0 flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-[var(--color-primary)] mt-1.5" />
                  {i < factura.historialEstados.length - 1 && (
                    <div className="flex-1 w-px bg-[var(--color-border)] my-1" />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="text-sm font-medium text-[var(--color-text)]">
                      {h.estadoAnterior && (
                        <>
                          <span className="text-[var(--color-text-muted)]">
                            {estadoLabels[h.estadoAnterior]}
                          </span>
                          <span className="text-[var(--color-text-muted)] mx-1">→</span>
                        </>
                      )}
                      <span>{estadoLabels[h.estadoNuevo]}</span>
                    </div>
                    <span className="text-xs text-[var(--color-text-muted)]">·</span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {formatDateTime(h.fecha)}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Por <span className="font-medium">{h.usuario}</span>
                  </div>
                  {h.comentario && (
                    <div className="text-sm text-[var(--color-text)] mt-1.5 italic">
                      "{h.comentario}"
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Trazabilidad de integraciones
          </CardTitle>
          <CardDescription>
            Mensajes intercambiados con sistemas externos relacionados a esta factura (ARCA, HSI vía
            X-Road). Click en cada uno para ver el payload completo.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <MensajesIntegracionLista
            mensajes={mensajesIntegracion}
            emptyText="Esta factura no registra mensajes de integración."
          />
        </CardContent>
      </Card>
    </div>
  );
}
