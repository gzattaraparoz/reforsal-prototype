"use client";

import Link from "next/link";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate } from "@/lib/utils";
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
  EstadoComprobanteBadge,
  Button,
} from "@/components/ui";
import { Upload, CheckCircle2, Clock, AlertCircle, ExternalLink } from "lucide-react";

export default function MisComprobantesPage() {
  const { comprobantes, obraSocialActivaId } = useReforsal();
  const osId = obraSocialActivaId ?? "os-osep";
  const misComp = comprobantes
    .filter((c) => c.obraSocialId === osId)
    .sort(
      (a, b) =>
        new Date(b.fechaCarga).getTime() - new Date(a.fechaCarga).getTime(),
    );

  const pendientes = misComp.filter((c) => c.estado === "pendiente").length;
  const totalImputado = misComp
    .filter(
      (c) => c.estado === "imputado_total" || c.estado === "imputado_parcial",
    )
    .reduce((s, c) => s + c.monto, 0);
  const rechazados = misComp.filter((c) => c.estado === "rechazado").length;

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-[var(--color-border)] flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text)]">
            Comprobantes de pago
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Historial de comprobantes cargados y su estado de imputación contra facturas.
          </p>
        </div>
        <Link href="/portal/comprobantes/nuevo">
          <Button>
            <Upload className="w-4 h-4" /> Cargar nuevo comprobante
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Total cargados"
          value={String(misComp.length)}
          hint="Histórico"
        />
        <Stat
          label="Imputado"
          value={formatARS(totalImputado)}
          hint="Aplicado a facturas"
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="success"
        />
        <Stat
          label="Pendientes"
          value={String(pendientes)}
          hint="En revisión por REFORSAL"
          icon={<Clock className="w-5 h-5" />}
          tone="warning"
        />
        <Stat
          label="Rechazados"
          value={String(rechazados)}
          hint="Requieren aclaración"
          icon={<AlertCircle className="w-5 h-5" />}
          tone={rechazados > 0 ? "danger" : "default"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de comprobantes</CardTitle>
          <CardDescription>
            Los comprobantes cargados son procesados por el equipo de Tesorería de REFORSAL para
            su imputación contra las facturas pendientes.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {misComp.length === 0 ? (
            <div className="py-12 text-center">
              <Upload className="w-8 h-8 mx-auto text-[var(--color-text-subtle)] mb-3" />
              <div className="text-sm text-[var(--color-text-muted)] mb-3">
                Aún no cargaste comprobantes de pago.
              </div>
              <Link href="/portal/comprobantes/nuevo">
                <Button size="sm">Cargar el primero</Button>
              </Link>
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Comprobante</TH>
                  <TH>Cargado</TH>
                  <TH>Fecha de pago</TH>
                  <TH align="right">Monto</TH>
                  <TH>Banco</TH>
                  <TH>Facturas imputadas</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {misComp.map((c) => (
                  <TR key={c.id}>
                    <TD className="font-mono text-xs">{c.numeroComprobante}</TD>
                    <TD className="text-sm">{formatDate(c.fechaCarga)}</TD>
                    <TD className="text-sm">{formatDate(c.fechaPago)}</TD>
                    <TD align="right" className="font-medium text-sm">
                      {formatARS(c.monto)}
                    </TD>
                    <TD>
                      <Badge tone={c.bancoOrigen === "nacion" ? "primary" : "purple"}>
                        {c.bancoOrigen === "nacion" ? "Nación" : "Supervielle"}
                      </Badge>
                    </TD>
                    <TD>
                      {c.facturasImputadas.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {c.facturasImputadas.map((fi) => (
                            <Link
                              key={fi.facturaId}
                              href={`/portal/facturas/${fi.facturaId}`}
                              className="text-xs text-[var(--color-primary)] hover:underline font-mono inline-flex items-center gap-0.5"
                            >
                              {fi.facturaId}
                              <ExternalLink className="w-2.5 h-2.5" />
                            </Link>
                          ))}
                        </div>
                      ) : c.observaciones ? (
                        <span className="text-xs text-[var(--color-text-muted)] italic">
                          {c.observaciones}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--color-text-subtle)]">—</span>
                      )}
                    </TD>
                    <TD>
                      <EstadoComprobanteBadge estado={c.estado} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
