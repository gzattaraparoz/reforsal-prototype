"use client";

import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, daysFromNow } from "@/lib/utils";
import {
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
  Wallet,
  AlertCircle,
  Banknote,
  Calendar,
  ArrowRight,
  Upload,
  CheckCircle2,
  ChevronRight,
  Tag,
} from "lucide-react";
import Link from "next/link";

export default function PortalDashboard() {
  const {
    obraSocialActivaId,
    getSaldoFinanciador,
    getFacturasObraSocial,
    getNotificacionesObraSocial,
    convenios,
    planesDePago,
  } = useReforsal();

  const osId = obraSocialActivaId ?? "os-osep";
  const saldo = getSaldoFinanciador(osId);
  const facturas = getFacturasObraSocial(osId);
  const notifs = getNotificacionesObraSocial(osId).filter((n) => !n.leida);

  const proximas = facturas
    .filter((f) => f.estado === "emitida")
    .filter((f) => {
      const d = daysFromNow(f.fechaVencimiento);
      return d >= 0 && d <= 15;
    })
    .sort(
      (a, b) =>
        new Date(a.fechaVencimiento).getTime() -
        new Date(b.fechaVencimiento).getTime(),
    )
    .slice(0, 5);

  const vencidas = facturas
    .filter((f) => f.estado === "vencida" || f.estado === "parcialmente_pagada")
    .sort(
      (a, b) =>
        new Date(a.fechaVencimiento).getTime() -
        new Date(b.fechaVencimiento).getTime(),
    )
    .slice(0, 5);

  const totalProximas = proximas.reduce((s, f) => s + f.saldoActual, 0);
  const convenioVigente = convenios.find(
    (c) => c.obraSocialId === osId && c.estado === "vigente",
  );
  const planActivo = planesDePago.find(
    (p) => p.obraSocialId === osId && (p.estado === "en_curso" || p.estado === "solicitado" || p.estado === "aprobado"),
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          Resumen de tu cuenta
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Estado actualizado al {formatDate(new Date())}.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Saldo total"
          value={formatARS(saldo.saldoTotal)}
          hint={`${saldo.facturasEmitidas + saldo.facturasVencidas + saldo.facturasEnGestion} facturas activas`}
          icon={<Wallet className="w-5 h-5" />}
          tone="primary"
        />
        <Stat
          label="Vence en 15 días"
          value={formatARS(totalProximas)}
          hint={`${proximas.length} facturas`}
          icon={<Calendar className="w-5 h-5" />}
        />
        <Stat
          label="Vencido"
          value={formatARS(saldo.saldoVencido)}
          hint={`${saldo.facturasVencidas} facturas`}
          icon={<AlertCircle className="w-5 h-5" />}
          tone="warning"
        />
        <Stat
          label="En mora (+60d)"
          value={formatARS(saldo.saldoEnMora)}
          hint="Considere regularizar"
          icon={<AlertCircle className="w-5 h-5" />}
          tone="danger"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Quick actions + alertas */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Acciones rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href="/portal/comprobantes/nuevo"
                className="flex items-center justify-between p-3 rounded-md border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Upload className="w-4 h-4 text-[var(--color-primary)]" />
                  <span className="text-sm font-medium">Cargar comprobante de pago</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-primary)]" />
              </Link>
              <Link
                href="/portal/facturas"
                className="flex items-center justify-between p-3 rounded-md border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Banknote className="w-4 h-4 text-[var(--color-primary)]" />
                  <span className="text-sm font-medium">Ver mis facturas</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-primary)]" />
              </Link>
              {!planActivo && (
                <Link
                  href="/portal/planes-pago"
                  className="flex items-center justify-between p-3 rounded-md border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Tag className="w-4 h-4 text-[var(--color-primary)]" />
                    <span className="text-sm font-medium">Solicitar plan de pago</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-primary)]" />
                </Link>
              )}
            </CardContent>
          </Card>

          {convenioVigente ? (
            <Card>
              <CardContent>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--color-success)]">
                      Convenio vigente
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)] mt-1">
                      Tiene un convenio de {convenioVigente.porcentajeDescuento}% de descuento por
                      pago a {convenioVigente.plazoPagoDias} días. Vence{" "}
                      {formatDate(convenioVigente.fechaFin)}.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <div className="flex items-start gap-3">
                  <Tag className="w-4 h-4 text-[var(--color-info)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--color-info)]">
                      Convenio de descuento disponible
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)] mt-1">
                      Adhiera al convenio de 10% de descuento por pagar a 45 días en lugar de los 30
                      habituales.
                    </div>
                    <Link
                      href="/portal/convenios"
                      className="text-xs text-[var(--color-primary)] hover:underline mt-2 inline-block"
                    >
                      Adherirse →
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {notifs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center justify-between">
                  Notificaciones
                  <Link
                    href="/portal/notificaciones"
                    className="text-xs text-[var(--color-primary)] font-normal hover:underline"
                  >
                    Ver todas
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {notifs.slice(0, 3).map((n) => (
                  <div
                    key={n.id}
                    className="p-2 rounded border-l-2 border-[var(--color-primary)] bg-[var(--color-primary-light)]/30"
                  >
                    <div className="text-sm font-medium text-[var(--color-text)]">
                      {n.titulo}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      {n.mensaje}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Próximos vencimientos */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Próximas a vencer</CardTitle>
              <CardDescription>Facturas que vencen en los próximos 15 días.</CardDescription>
            </div>
            <Link
              href="/portal/facturas"
              className="text-sm text-[var(--color-primary)] hover:underline flex items-center gap-1"
            >
              Todas las facturas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {proximas.length === 0 ? (
              <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                No tiene vencimientos próximos.
              </div>
            ) : (
              <Table>
                <THead>
                  <TR>
                    <TH>Factura</TH>
                    <TH>Período</TH>
                    <TH align="right">Monto</TH>
                    <TH>Vence</TH>
                  </TR>
                </THead>
                <TBody>
                  {proximas.map((f) => {
                    const dias = daysFromNow(f.fechaVencimiento);
                    return (
                      <TR
                        key={f.id}
                        onClick={() => {
                          window.location.href = `/portal/facturas/${f.id}`;
                        }}
                      >
                        <TD className="font-mono text-xs text-[var(--color-primary)]">
                          {f.numero}
                        </TD>
                        <TD className="text-sm">{f.periodo}</TD>
                        <TD align="right" className="font-medium text-sm">
                          {formatARS(f.saldoActual)}
                        </TD>
                        <TD>
                          <div className="text-sm">{formatDate(f.fechaVencimiento)}</div>
                          <Badge
                            tone={dias <= 3 ? "danger" : dias <= 7 ? "warning" : "neutral"}
                            className="mt-0.5 text-[10px]"
                          >
                            {dias} días
                          </Badge>
                        </TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Vencidas */}
      {vencidas.length > 0 && (
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[var(--color-warning)]">Facturas vencidas</CardTitle>
              <CardDescription>
                Regularice estas facturas para evitar intereses adicionales y emisión de boleta de
                deuda.
              </CardDescription>
            </div>
            <Button size="sm">Regularizar</Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <THead>
                <TR>
                  <TH>Factura</TH>
                  <TH>Período</TH>
                  <TH align="right">Saldo</TH>
                  <TH>Venció</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {vencidas.map((f) => {
                  const dias = Math.abs(daysFromNow(f.fechaVencimiento));
                  return (
                    <TR
                      key={f.id}
                      onClick={() => {
                        window.location.href = `/portal/facturas/${f.id}`;
                      }}
                    >
                      <TD className="font-mono text-xs text-[var(--color-primary)]">
                        {f.numero}
                      </TD>
                      <TD className="text-sm">{f.periodo}</TD>
                      <TD align="right" className="font-medium text-sm">
                        {formatARS(f.saldoActual)}
                      </TD>
                      <TD>
                        <div className="text-sm">{formatDate(f.fechaVencimiento)}</div>
                        <Badge tone="danger" className="mt-0.5 text-[10px]">
                          hace {dias} días
                        </Badge>
                      </TD>
                      <TD>
                        <EstadoFacturaBadge estado={f.estado} />
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
