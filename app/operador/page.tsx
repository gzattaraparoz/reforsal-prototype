"use client";

import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, daysFromNow } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Stat,
  PageHeader,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  EstadoFacturaBadge,
  Badge,
} from "@/components/ui";
import {
  Wallet,
  TrendingUp,
  AlertCircle,
  Banknote,
  ArrowRight,
  Building2,
} from "lucide-react";
import Link from "next/link";

export default function OperadorDashboard() {
  const { facturas, getAllSaldos, getObraSocial, extractos } = useReforsal();

  const saldos = getAllSaldos();
  const totalRecaudable = saldos.reduce((s, x) => s + x.saldoTotal, 0);
  const totalVencido = saldos.reduce((s, x) => s + x.saldoVencido, 0);
  const totalEnMora = saldos.reduce((s, x) => s + x.saldoEnMora, 0);
  const totalEnGestion = saldos.reduce((s, x) => s + x.saldoEnGestion, 0);
  const facturasPagadasMes = facturas.filter(
    (f) => f.estado === "pagada" && daysFromNow(f.fechaVencimiento) > -45,
  ).length;
  const extractosSinIdentificar = extractos.filter(
    (e) => e.estado === "sin_identificar",
  ).length;

  // Próximos vencimientos
  const proximosVencimientos = facturas
    .filter((f) => f.estado === "emitida")
    .filter((f) => {
      const dias = daysFromNow(f.fechaVencimiento);
      return dias >= 0 && dias <= 15;
    })
    .sort(
      (a, b) =>
        new Date(a.fechaVencimiento).getTime() -
        new Date(b.fechaVencimiento).getTime(),
    )
    .slice(0, 6);

  // Top 5 financiadores con mayor saldo
  const topSaldos = [...saldos]
    .filter((s) => s.saldoTotal > 0)
    .sort((a, b) => b.saldoTotal - a.saldoTotal)
    .slice(0, 5);
  const maxSaldo = topSaldos[0]?.saldoTotal ?? 1;

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Resumen general"
        description="Vista consolidada de la operación financiera del REFORSAL."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Total recaudable"
          value={formatARS(totalRecaudable)}
          hint={`Sobre ${facturas.length} facturas`}
          icon={<Wallet className="w-6 h-6" />}
          tone="primary"
        />
        <Stat
          label="Saldo vencido"
          value={formatARS(totalVencido)}
          hint={`${facturas.filter((f) => f.estado === "vencida").length} facturas vencidas`}
          icon={<AlertCircle className="w-6 h-6" />}
          tone="warning"
        />
        <Stat
          label="En mora (+60 días)"
          value={formatARS(totalEnMora)}
          hint="Candidatos a boleta de deuda"
          icon={<AlertCircle className="w-6 h-6" />}
          tone="danger"
        />
        <Stat
          label="En gestión"
          value={formatARS(totalEnGestion)}
          hint="Acuerdos / BD / Judicial"
          icon={<Banknote className="w-6 h-6" />}
          tone="default"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Top financiadores */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Saldo por financiador</CardTitle>
              <CardDescription>
                Top 5 financiadores con mayor saldo pendiente. La barra muestra la composición del
                saldo por estado de cobranza.
              </CardDescription>
            </div>
            <Link
              href="/operador/cuenta-corriente"
              className="text-sm text-[var(--color-primary)] hover:underline flex items-center gap-1"
            >
              Ver todos <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {/* Leyenda */}
            <div className="flex flex-wrap items-center gap-4 mb-4 pb-3 border-b border-[var(--color-border)]">
              <LegendDot color="success" label="Sano (no vencido)" />
              <LegendDot color="warning" label="Vencido (≤60 días)" />
              <LegendDot color="danger" label="Mora (+60 días)" />
              <LegendDot color="purple" label="En gestión" />
            </div>

            <div className="space-y-4">
              {topSaldos.map((s) => {
                const os = getObraSocial(s.obraSocialId);
                if (!os) return null;
                // Composición del saldo
                const sano = s.saldoTotal - s.saldoVencido - s.saldoEnGestion;
                const vencidoSinMora = Math.max(s.saldoVencido - s.saldoEnMora, 0);
                const mora = s.saldoEnMora;
                const gestion = s.saldoEnGestion;
                // Porcentajes relativos al saldo máximo (para comparar tamaños entre financiadores)
                const sanoPct = (sano / maxSaldo) * 100;
                const vencidoPct = (vencidoSinMora / maxSaldo) * 100;
                const moraPct = (mora / maxSaldo) * 100;
                const gestionPct = (gestion / maxSaldo) * 100;

                return (
                  <Link
                    key={s.obraSocialId}
                    href={`/operador/cuenta-corriente/${s.obraSocialId}`}
                    className="block p-3 -mx-3 rounded-md hover:bg-[var(--color-neutral-light)] transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded bg-[var(--color-info-light)] text-[var(--color-info)] flex items-center justify-center">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-medium text-sm text-[var(--color-text)]">
                            {os.nombreCorto}
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)]">
                            {s.facturasEmitidas + s.facturasVencidas + s.facturasEnGestion}{" "}
                            facturas activas
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-sm text-[var(--color-text)]">
                          {formatARS(s.saldoTotal)}
                        </div>
                        {s.saldoEnMora > 0 && (
                          <div className="text-xs text-[var(--color-danger)]">
                            En mora: {formatARS(s.saldoEnMora)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex h-2.5 w-full bg-[var(--color-neutral-light)] rounded-full overflow-hidden">
                      {sano > 0 && (
                        <div
                          className="bg-[var(--color-success)]"
                          style={{ width: `${sanoPct}%` }}
                          title={`Sano: ${formatARS(sano)}`}
                        />
                      )}
                      {vencidoSinMora > 0 && (
                        <div
                          className="bg-[var(--color-warning)]"
                          style={{ width: `${vencidoPct}%` }}
                          title={`Vencido (≤60d): ${formatARS(vencidoSinMora)}`}
                        />
                      )}
                      {mora > 0 && (
                        <div
                          className="bg-[var(--color-danger)]"
                          style={{ width: `${moraPct}%` }}
                          title={`Mora (+60d): ${formatARS(mora)}`}
                        />
                      )}
                      {gestion > 0 && (
                        <div
                          className="bg-[var(--color-purple)]"
                          style={{ width: `${gestionPct}%` }}
                          title={`En gestión: ${formatARS(gestion)}`}
                        />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Alertas */}
        <Card>
          <CardHeader>
            <CardTitle>Alertas operativas</CardTitle>
            <CardDescription>Acciones que requieren atención.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {extractosSinIdentificar > 0 && (
              <Link
                href="/operador/conciliacion"
                className="flex items-start gap-3 p-3 rounded-md bg-[var(--color-warning-light)] hover:bg-amber-100 transition-colors"
              >
                <AlertCircle className="w-4 h-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--color-warning)]">
                    {extractosSinIdentificar} ingresos sin identificar
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    Conciliación bancaria pendiente.
                  </div>
                </div>
              </Link>
            )}

            <Link
              href="/operador/facturacion"
              className="flex items-start gap-3 p-3 rounded-md bg-[var(--color-info-light)] hover:bg-blue-100 transition-colors"
            >
              <FileText className="w-4 h-4 text-[var(--color-info)] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--color-info)]">
                  Remitos validados pendientes de facturar
                </div>
                <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  Listos en HSI para emisión de factura.
                </div>
              </div>
            </Link>

            {totalEnMora > 0 && (
              <div className="flex items-start gap-3 p-3 rounded-md bg-[var(--color-danger-light)]">
                <AlertCircle className="w-4 h-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--color-danger)]">
                    {formatARS(totalEnMora)} en mora +60 días
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    Evaluar emisión de boleta de deuda.
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 p-3 rounded-md bg-[var(--color-success-light)]">
              <TrendingUp className="w-4 h-4 text-[var(--color-success)] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--color-success)]">
                  {facturasPagadasMes} facturas pagadas este período
                </div>
                <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  Recaudación dentro de objetivos.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Próximos vencimientos */}
      <Card>
        <CardHeader>
          <CardTitle>Próximos vencimientos (próximos 15 días)</CardTitle>
          <CardDescription>
            Facturas emitidas con vencimiento próximo, por orden cronológico.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {proximosVencimientos.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--color-text-muted)]">
              No hay vencimientos en los próximos 15 días.
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Factura</TH>
                  <TH>Financiador</TH>
                  <TH>Período</TH>
                  <TH align="right">Monto</TH>
                  <TH>Vence</TH>
                  <TH>Días</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {proximosVencimientos.map((f) => {
                  const os = getObraSocial(f.obraSocialId);
                  const dias = daysFromNow(f.fechaVencimiento);
                  return (
                    <TR key={f.id}>
                      <TD>
                        <Link
                          href={`/operador/facturas/${f.id}`}
                          className="font-mono text-xs text-[var(--color-primary)] hover:underline"
                        >
                          {f.numero}
                        </Link>
                      </TD>
                      <TD className="text-sm">{os?.nombreCorto}</TD>
                      <TD className="text-sm text-[var(--color-text-muted)]">
                        {f.periodo}
                      </TD>
                      <TD align="right" className="font-medium text-sm">
                        {formatARS(f.saldoActual)}
                      </TD>
                      <TD className="text-sm">{formatDate(f.fechaVencimiento)}</TD>
                      <TD>
                        <Badge
                          tone={
                            dias <= 3 ? "danger" : dias <= 7 ? "warning" : "neutral"
                          }
                        >
                          {dias} días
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LegendDot({
  color,
  label,
}: {
  color: "success" | "warning" | "danger" | "purple";
  label: string;
}) {
  const bg = {
    success: "bg-[var(--color-success)]",
    warning: "bg-[var(--color-warning)]",
    danger: "bg-[var(--color-danger)]",
    purple: "bg-[var(--color-purple)]",
  }[color];
  return (
    <div className="flex items-center gap-1.5">
      <span className={`w-2.5 h-2.5 rounded-full ${bg}`} />
      <span className="text-xs text-[var(--color-text-muted)]">{label}</span>
    </div>
  );
}

function FileText(props: { className?: string }) {
  // Inline icon since lucide-react may have name collision -- we use the icon variant
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={props.className}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}
