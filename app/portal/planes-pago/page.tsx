"use client";

import { useState, useMemo } from "react";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Stat,
  Button,
  Badge,
  EstadoPlanBadge,
  EstadoCuotaBadge,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Select,
  Label,
  Input,
  Progress,
} from "@/components/ui";
import {
  ClipboardList,
  CheckCircle2,
  Plus,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";

export default function PlanesPagoPage() {
  const {
    planesDePago,
    obraSocialActivaId,
    getFacturasObraSocial,
    solicitarPlanPago,
  } = useReforsal();
  const osId = obraSocialActivaId ?? "os-osep";
  const misPlanes = planesDePago.filter((p) => p.obraSocialId === osId);
  const activos = misPlanes.filter((p) =>
    ["solicitado", "aprobado", "en_curso"].includes(p.estado),
  );
  const historico = misPlanes.filter((p) =>
    ["completado", "rechazado", "incumplido"].includes(p.estado),
  );

  const facturasElegibles = getFacturasObraSocial(osId).filter((f) =>
    ["vencida", "parcialmente_pagada"].includes(f.estado),
  );

  const [solicitando, setSolicitando] = useState(false);
  const [facturasSel, setFacturasSel] = useState<Set<string>>(new Set());
  const [cantCuotas, setCantCuotas] = useState<number>(6);
  const [planExpandido, setPlanExpandido] = useState<string | null>(
    activos[0]?.id ?? null,
  );

  const totalSel = useMemo(
    () =>
      facturasElegibles
        .filter((f) => facturasSel.has(f.id))
        .reduce((s, f) => s + f.saldoActual, 0),
    [facturasElegibles, facturasSel],
  );

  const interesesEstimados = totalSel * 0.04 * (cantCuotas / 12);
  const totalEstimado = totalSel + interesesEstimados;
  const valorCuota = cantCuotas > 0 ? totalEstimado / cantCuotas : 0;

  const handleSubmit = () => {
    solicitarPlanPago({
      obraSocialId: osId,
      facturasIds: Array.from(facturasSel),
      cantidadCuotas: cantCuotas,
    });
    setSolicitando(false);
    setFacturasSel(new Set());
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text)]">Planes de pago</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Solicite y gestione planes de pago en cuotas para regularizar facturas vencidas.
          </p>
        </div>
        {!solicitando && facturasElegibles.length > 0 && (
          <Button onClick={() => setSolicitando(true)}>
            <Plus className="w-4 h-4" />
            Nuevo plan de pago
          </Button>
        )}
      </div>

      {solicitando && (
        <Card className="mb-6 border-[var(--color-primary)]/30">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Solicitar plan de pago</CardTitle>
              <CardDescription>
                Seleccione las facturas a incluir y la cantidad de cuotas deseada.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSolicitando(false)}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label>Facturas a incluir</Label>
              <div className="border border-[var(--color-border)] rounded-md overflow-hidden">
                <Table>
                  <THead>
                    <TR>
                      <TH className="w-8" align="center">
                        <input
                          type="checkbox"
                          checked={
                            facturasSel.size === facturasElegibles.length &&
                            facturasElegibles.length > 0
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFacturasSel(new Set(facturasElegibles.map((f) => f.id)));
                            } else {
                              setFacturasSel(new Set());
                            }
                          }}
                        />
                      </TH>
                      <TH>Factura</TH>
                      <TH>Período</TH>
                      <TH>Venció</TH>
                      <TH align="right">Saldo</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {facturasElegibles.map((f) => (
                      <TR
                        key={f.id}
                        onClick={() => {
                          setFacturasSel((prev) => {
                            const next = new Set(prev);
                            if (next.has(f.id)) next.delete(f.id);
                            else next.add(f.id);
                            return next;
                          });
                        }}
                        className={facturasSel.has(f.id) ? "bg-[var(--color-primary-light)]/40" : ""}
                      >
                        <TD align="center">
                          <input
                            type="checkbox"
                            checked={facturasSel.has(f.id)}
                            onChange={() => {}}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </TD>
                        <TD className="font-mono text-xs">{f.numero}</TD>
                        <TD className="text-sm">{f.periodo}</TD>
                        <TD className="text-sm">{formatDate(f.fechaVencimiento)}</TD>
                        <TD align="right" className="font-medium text-sm">
                          {formatARS(f.saldoActual)}
                        </TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cuotas">Cantidad de cuotas</Label>
                <Select
                  id="cuotas"
                  value={String(cantCuotas)}
                  onChange={(e) => setCantCuotas(parseInt(e.target.value, 10))}
                >
                  {[3, 6, 9, 12, 18, 24].map((n) => (
                    <option key={n} value={n}>
                      {n} cuotas
                    </option>
                  ))}
                </Select>
                <div className="text-xs text-[var(--color-text-muted)] mt-1">
                  Interés de financiación: 4% anual (regla actual del REFORSAL).
                </div>
              </div>
            </div>

            <div className="p-4 rounded-md bg-[var(--color-neutral-light)]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                    Capital
                  </div>
                  <div className="font-semibold mt-0.5">{formatARS(totalSel)}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                    Intereses
                  </div>
                  <div className="font-semibold mt-0.5">{formatARS(interesesEstimados)}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                    Total
                  </div>
                  <div className="font-semibold mt-0.5">{formatARS(totalEstimado)}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                    Cuota mensual
                  </div>
                  <div className="font-semibold mt-0.5">{formatARS(valorCuota)}</div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSolicitando(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={facturasSel.size === 0}>
                Solicitar plan
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {activos.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-[var(--color-text)] uppercase tracking-wider mb-3">
            Planes activos
          </h2>
          <div className="space-y-3">
            {activos.map((p) => (
              <PlanCard
                key={p.id}
                plan={p}
                expanded={planExpandido === p.id}
                onToggle={() => setPlanExpandido(planExpandido === p.id ? null : p.id)}
              />
            ))}
          </div>
        </div>
      )}

      {historico.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Histórico</CardTitle>
            <CardDescription>Planes anteriores completados o cancelados.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <THead>
                <TR>
                  <TH>Solicitud</TH>
                  <TH>Cuotas</TH>
                  <TH align="right">Capital</TH>
                  <TH align="right">Total con intereses</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {historico.map((p) => (
                  <TR key={p.id}>
                    <TD className="text-sm">{formatDate(p.fechaSolicitud)}</TD>
                    <TD className="text-sm">{p.cantidadCuotas}</TD>
                    <TD align="right" className="text-sm">
                      {formatARS(p.totalCapital)}
                    </TD>
                    <TD align="right" className="font-medium text-sm">
                      {formatARS(p.totalCapital + p.totalIntereses)}
                    </TD>
                    <TD>
                      <EstadoPlanBadge estado={p.estado} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activos.length === 0 && historico.length === 0 && !solicitando && (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardList className="w-8 h-8 mx-auto text-[var(--color-text-subtle)] mb-3" />
            <div className="text-base font-medium text-[var(--color-text)]">
              No tiene planes de pago
            </div>
            <p className="text-sm text-[var(--color-text-muted)] mt-1 max-w-md mx-auto">
              Si tiene facturas vencidas, puede solicitar un plan de pago en cuotas para
              regularizar su situación con REFORSAL.
            </p>
            {facturasElegibles.length > 0 && (
              <Button className="mt-4" onClick={() => setSolicitando(true)}>
                Solicitar plan
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function PlanCard({
  plan,
  expanded,
  onToggle,
}: {
  plan: ReturnType<typeof useReforsal>["planesDePago"][number];
  expanded: boolean;
  onToggle: () => void;
}) {
  const cuotasPagadas = plan.cuotas.filter((c) => c.estado === "pagada").length;
  const cuotasVencidas = plan.cuotas.filter((c) => c.estado === "vencida").length;
  const pctAvance =
    plan.cuotas.length > 0 ? (cuotasPagadas / plan.cuotas.length) * 100 : 0;

  return (
    <Card>
      <button onClick={onToggle} className="w-full text-left">
        <CardContent className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <EstadoPlanBadge estado={plan.estado} />
              <span className="text-sm text-[var(--color-text-muted)]">
                Solicitado el {formatDate(plan.fechaSolicitud)}
              </span>
            </div>
            <div className="text-base font-semibold text-[var(--color-text)]">
              {plan.cantidadCuotas} cuotas · {formatARS(plan.totalCapital + plan.totalIntereses)}
            </div>
            {plan.cuotas.length > 0 && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)] mb-1">
                  <span>
                    {cuotasPagadas} de {plan.cuotas.length} cuotas pagadas
                  </span>
                  {cuotasVencidas > 0 && (
                    <span className="text-[var(--color-danger)]">
                      {cuotasVencidas} vencidas
                    </span>
                  )}
                </div>
                <Progress
                  value={pctAvance}
                  tone={cuotasVencidas > 0 ? "warning" : "primary"}
                />
              </div>
            )}
          </div>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-[var(--color-text-muted)] shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[var(--color-text-muted)] shrink-0" />
          )}
        </CardContent>
      </button>

      {expanded && plan.cuotas.length > 0 && (
        <div className="border-t border-[var(--color-border)]">
          <Table>
            <THead>
              <TR>
                <TH>Cuota</TH>
                <TH>Vence</TH>
                <TH align="right">Capital</TH>
                <TH align="right">Intereses</TH>
                <TH align="right">Total</TH>
                <TH>Estado</TH>
              </TR>
            </THead>
            <TBody>
              {plan.cuotas.map((c) => (
                <TR key={c.numero}>
                  <TD className="text-sm">{c.numero} / {plan.cantidadCuotas}</TD>
                  <TD className="text-sm">{formatDate(c.fechaVencimiento)}</TD>
                  <TD align="right" className="text-sm">
                    {formatARS(c.montoCapital)}
                  </TD>
                  <TD align="right" className="text-sm">
                    {formatARS(c.montoIntereses)}
                  </TD>
                  <TD align="right" className="font-medium text-sm">
                    {formatARS(c.montoCapital + c.montoIntereses)}
                  </TD>
                  <TD>
                    <EstadoCuotaBadge estado={c.estado} />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      )}
    </Card>
  );
}
