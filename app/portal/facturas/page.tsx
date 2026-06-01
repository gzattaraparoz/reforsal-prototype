"use client";

import { useState, useMemo } from "react";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, daysFromNow } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Badge,
  EstadoFacturaBadge,
  Input,
  Select,
  Stat,
} from "@/components/ui";
import { Search, Wallet, AlertCircle, CheckCircle2, Banknote } from "lucide-react";
import type { EstadoFactura } from "@/lib/types";

export default function MisFacturasPage() {
  const { obraSocialActivaId, getFacturasObraSocial, getEfector } = useReforsal();
  const osId = obraSocialActivaId ?? "os-osep";
  const allFacturas = getFacturasObraSocial(osId);

  const [filtroEstado, setFiltroEstado] = useState<EstadoFactura | "todas">("todas");
  const [search, setSearch] = useState("");

  const facturas = useMemo(() => {
    return allFacturas
      .filter((f) => filtroEstado === "todas" || f.estado === filtroEstado)
      .filter(
        (f) =>
          search === "" ||
          f.numero.includes(search) ||
          f.periodo.toLowerCase().includes(search.toLowerCase()),
      )
      .sort(
        (a, b) =>
          new Date(b.fechaEmision).getTime() - new Date(a.fechaEmision).getTime(),
      );
  }, [allFacturas, filtroEstado, search]);

  const totalPendiente = allFacturas
    .filter((f) => ["emitida", "vencida", "parcialmente_pagada"].includes(f.estado))
    .reduce((s, f) => s + f.saldoActual, 0);
  const totalPagado = allFacturas
    .filter((f) => f.estado === "pagada")
    .reduce((s, f) => s + f.montoOriginal, 0);
  const cantidadVencidas = allFacturas.filter(
    (f) => f.estado === "vencida" || f.estado === "parcialmente_pagada",
  ).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Mis facturas</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Listado completo de facturas emitidas por REFORSAL a su obra social.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Total facturas"
          value={String(allFacturas.length)}
          hint="Histórico"
          icon={<Banknote className="w-5 h-5" />}
        />
        <Stat
          label="Pendientes de pago"
          value={formatARS(totalPendiente)}
          hint="Saldo abierto"
          icon={<Wallet className="w-5 h-5" />}
          tone="primary"
        />
        <Stat
          label="Vencidas"
          value={String(cantidadVencidas)}
          hint="Requieren atención"
          icon={<AlertCircle className="w-5 h-5" />}
          tone="warning"
        />
        <Stat
          label="Pagadas"
          value={formatARS(totalPagado)}
          hint="Acumulado"
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="success"
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Listado de facturas</CardTitle>
              <CardDescription>
                Las facturas se generan a partir de los remitos validados en HSI. Cada cambio de
                estado queda registrado con auditoría completa.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value as EstadoFactura | "todas")}
                className="w-44"
              >
                <option value="todas">Todos los estados</option>
                <option value="emitida">Emitidas</option>
                <option value="vencida">Vencidas</option>
                <option value="parcialmente_pagada">Pago parcial</option>
                <option value="pagada">Pagadas</option>
                <option value="en_acuerdo">En acuerdo</option>
                <option value="en_boleta_deuda">Boleta de deuda</option>
              </Select>
              <div className="relative w-56">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                <Input
                  placeholder="Buscar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {facturas.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--color-text-muted)]">
              No se encontraron facturas con los filtros actuales.
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Factura</TH>
                  <TH>Período</TH>
                  <TH>Efector</TH>
                  <TH>Emisión</TH>
                  <TH>Vencimiento</TH>
                  <TH align="right">Saldo</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {facturas.map((f) => {
                  const efector = getEfector(f.efectorId);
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
                      <TD className="text-sm">{efector?.nombre}</TD>
                      <TD className="text-sm">{formatDate(f.fechaEmision)}</TD>
                      <TD>
                        <div className="text-sm">{formatDate(f.fechaVencimiento)}</div>
                        {(f.estado === "emitida" || f.estado === "vencida") && (
                          <div
                            className={`text-xs ${dias < 0 ? "text-[var(--color-danger)]" : dias <= 7 ? "text-[var(--color-warning)]" : "text-[var(--color-text-muted)]"}`}
                          >
                            {dias < 0 ? `${Math.abs(dias)} días vencida` : `en ${dias} días`}
                          </div>
                        )}
                      </TD>
                      <TD align="right" className="font-medium text-sm">
                        {formatARS(f.saldoActual)}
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
