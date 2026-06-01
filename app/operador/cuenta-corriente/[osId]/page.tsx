"use client";

import { use, useState, useMemo } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, daysFromNow } from "@/lib/utils";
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
  Input,
  Select,
  Button,
} from "@/components/ui";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  ChevronLeft,
  Search,
  FileText,
} from "lucide-react";
import type { EstadoFactura } from "@/lib/types";

export default function FinanciadorDetalle({
  params,
}: {
  params: Promise<{ osId: string }>;
}) {
  const { osId } = use(params);
  const {
    getObraSocial,
    getFacturasObraSocial,
    getSaldoFinanciador,
    getEfector,
    convenios,
  } = useReforsal();

  const os = getObraSocial(osId);
  if (!os) return notFound();

  const saldo = getSaldoFinanciador(osId);
  const allFacturas = getFacturasObraSocial(osId);
  const convenioVigente = convenios.find(
    (c) => c.obraSocialId === osId && c.estado === "vigente",
  );

  const [filtroEstado, setFiltroEstado] = useState<EstadoFactura | "todas">("todas");
  const [search, setSearch] = useState("");

  const facturas = useMemo(() => {
    return allFacturas
      .filter((f) => filtroEstado === "todas" || f.estado === filtroEstado)
      .filter(
        (f) =>
          search === "" ||
          f.numero.includes(search) ||
          f.periodo.toLowerCase().includes(search.toLowerCase()) ||
          f.remitoNumero.toLowerCase().includes(search.toLowerCase()),
      )
      .sort(
        (a, b) =>
          new Date(b.fechaEmision).getTime() - new Date(a.fechaEmision).getTime(),
      );
  }, [allFacturas, filtroEstado, search]);

  const estadoCounts = useMemo(() => {
    const counts = new Map<EstadoFactura, number>();
    allFacturas.forEach((f) => {
      counts.set(f.estado, (counts.get(f.estado) ?? 0) + 1);
    });
    return counts;
  }, [allFacturas]);

  return (
    <div className="max-w-7xl mx-auto">
      <Link
        href="/operador/cuenta-corriente"
        className="inline-flex items-center gap-1 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-4"
      >
        <ChevronLeft className="w-4 h-4" />
        Cuenta Corriente
      </Link>

      <PageHeader
        title={os.nombre}
        description={`CUIT ${os.cuit} · Plazo de pago ${os.plazoPagoDias} días`}
        actions={
          <>
            <Button variant="outline">Generar reporte</Button>
            <Button>Acuerdo de pago</Button>
          </>
        }
      />

      {/* Info de la OS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="space-y-2 text-sm">
            <div className="font-medium text-[var(--color-text)] flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-[var(--color-text-muted)]" />
              Datos del financiador
            </div>
            <div className="flex items-start gap-2 text-[var(--color-text-muted)]">
              <Mail className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{os.contactoEmail}</span>
            </div>
            <div className="flex items-start gap-2 text-[var(--color-text-muted)]">
              <Phone className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{os.contactoTelefono}</span>
            </div>
            <div className="flex items-start gap-2 text-[var(--color-text-muted)]">
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{os.domicilio}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent>
            <div className="font-medium text-[var(--color-text)] flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-[var(--color-text-muted)]" />
              Convenios
            </div>
            {convenioVigente ? (
              <div className="p-3 rounded-md bg-[var(--color-success-light)]">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-medium text-[var(--color-success)]">
                    Convenio vigente · {convenioVigente.porcentajeDescuento}% de descuento
                  </div>
                  <Badge tone="success">Activo</Badge>
                </div>
                <div className="text-xs text-[var(--color-text-muted)]">
                  Pago a {convenioVigente.plazoPagoDias} días · Vence{" "}
                  {formatDate(convenioVigente.fechaFin)} ·{" "}
                  {convenioVigente.facturasBeneficiadas} facturas adheridas ·{" "}
                  {formatARS(convenioVigente.totalDescontado)} descontado
                </div>
              </div>
            ) : (
              <div className="text-sm text-[var(--color-text-muted)]">
                Sin convenio vigente. Considere proponer convenio de descuento.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stats financieras */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Saldo total"
          value={formatARS(saldo.saldoTotal)}
          hint={`${saldo.facturasEmitidas + saldo.facturasVencidas + saldo.facturasEnGestion} facturas activas`}
          tone="primary"
        />
        <Stat
          label="Vencido"
          value={formatARS(saldo.saldoVencido)}
          hint={`${saldo.facturasVencidas} facturas`}
          tone="warning"
        />
        <Stat
          label="En mora"
          value={formatARS(saldo.saldoEnMora)}
          hint="+60 días"
          tone="danger"
        />
        <Stat
          label="En gestión"
          value={formatARS(saldo.saldoEnGestion)}
          hint={`${saldo.facturasEnGestion} casos`}
          tone="default"
        />
      </div>

      {/* Tabla de facturas */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Facturas</CardTitle>
              <CardDescription>
                Histórico completo con estado, NC/ND vinculadas e historial auditable.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value as EstadoFactura | "todas")}
                className="w-52"
              >
                <option value="todas">
                  Todas ({allFacturas.length})
                </option>
                <option value="emitida">
                  Emitidas ({estadoCounts.get("emitida") ?? 0})
                </option>
                <option value="vencida">
                  Vencidas ({estadoCounts.get("vencida") ?? 0})
                </option>
                <option value="parcialmente_pagada">
                  Parciales ({estadoCounts.get("parcialmente_pagada") ?? 0})
                </option>
                <option value="pagada">
                  Pagadas ({estadoCounts.get("pagada") ?? 0})
                </option>
                <option value="en_acuerdo">
                  En acuerdo ({estadoCounts.get("en_acuerdo") ?? 0})
                </option>
                <option value="en_boleta_deuda">
                  Boleta de deuda ({estadoCounts.get("en_boleta_deuda") ?? 0})
                </option>
                <option value="en_proceso_judicial">
                  Judiciales ({estadoCounts.get("en_proceso_judicial") ?? 0})
                </option>
              </Select>
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                <Input
                  placeholder="Buscar factura, período..."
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
                  <TH align="right">Monto original</TH>
                  <TH align="right">Saldo actual</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {facturas.map((f) => {
                  const efector = getEfector(f.efectorId);
                  const dias = daysFromNow(f.fechaVencimiento);
                  const tieneNC = f.notasCredito.length > 0;
                  const tieneND = f.notasDebito.length > 0;
                  return (
                    <TR
                      key={f.id}
                      onClick={() => {
                        window.location.href = `/operador/facturas/${f.id}`;
                      }}
                    >
                      <TD>
                        <div className="font-mono text-xs text-[var(--color-primary)]">
                          {f.numero}
                        </div>
                        <div className="flex gap-1 mt-1">
                          {tieneNC && (
                            <Badge tone="info" className="text-[10px] px-1">
                              {f.notasCredito.length} NC
                            </Badge>
                          )}
                          {tieneND && (
                            <Badge tone="warning" className="text-[10px] px-1">
                              {f.notasDebito.length} ND
                            </Badge>
                          )}
                        </div>
                      </TD>
                      <TD className="text-sm">{f.periodo}</TD>
                      <TD className="text-sm">
                        <div>{efector?.nombre}</div>
                        <div className="text-xs text-[var(--color-text-muted)]">
                          {efector?.cuc} · {efector?.rnas}
                        </div>
                      </TD>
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
                      <TD align="right" className="text-sm">
                        {formatARS(f.montoOriginal)}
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
