"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, daysFromNow } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  Download,
  Hospital,
  Receipt,
  Banknote,
  Upload,
} from "lucide-react";

export default function FacturaDetallePortal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getFactura, getEfector } = useReforsal();
  const factura = getFactura(id);
  if (!factura) return notFound();

  const efector = getEfector(factura.efectorId);
  const dias = daysFromNow(factura.fechaVencimiento);
  const totalNC = factura.notasCredito.reduce((s, x) => s + x.monto, 0);
  const totalND = factura.notasDebito.reduce((s, x) => s + x.monto, 0);
  const totalPagado = factura.pagosImputados.reduce((s, x) => s + x.monto, 0);

  return (
    <div>
      <Link
        href="/portal/facturas"
        className="inline-flex items-center gap-1 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-4"
      >
        <ChevronLeft className="w-4 h-4" />
        Mis facturas
      </Link>

      <div className="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-[var(--color-border)] flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text)]">
            Factura {factura.numero}
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Período {factura.periodo} · Emitida el {formatDate(factura.fechaEmision)}
          </p>
          <div className="flex items-center gap-2 mt-3">
            <EstadoFacturaBadge estado={factura.estado} />
            <span className="text-sm text-[var(--color-text-muted)]">
              {factura.estado === "emitida" && dias >= 0 && `Vence en ${dias} días`}
              {factura.estado === "vencida" && `Vencida hace ${Math.abs(dias)} días`}
              {factura.estado === "pagada" && "Cancelada totalmente"}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4" /> Descargar PDF
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4" /> Descargar XML
          </Button>
          {factura.saldoActual > 0 && (
            <Link href="/portal/comprobantes/nuevo">
              <Button>
                <Upload className="w-4 h-4" /> Cargar pago
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Stat
          label="Monto original"
          value={formatARS(factura.montoOriginal)}
          hint={`Vence ${formatDate(factura.fechaVencimiento)}`}
        />
        <Stat
          label="Saldo actual"
          value={formatARS(factura.saldoActual)}
          hint={factura.saldoActual === 0 ? "Cancelada" : "Pendiente"}
          tone={factura.saldoActual === 0 ? "success" : "primary"}
        />
        <Stat
          label="Pagado"
          value={formatARS(totalPagado)}
          hint={`${factura.pagosImputados.length} comprobantes`}
          tone="default"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Datos de la factura</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-0.5">
                  Número
                </dt>
                <dd className="font-mono">{factura.numero}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-0.5">
                  Remito (HSI)
                </dt>
                <dd className="font-mono">{factura.remitoNumero}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-0.5">
                  Emisión
                </dt>
                <dd>{formatDate(factura.fechaEmision)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-0.5">
                  Vencimiento
                </dt>
                <dd>{formatDate(factura.fechaVencimiento)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-0.5">
                  Período facturado
                </dt>
                <dd>{factura.periodo}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hospital className="w-4 h-4" />
              Efector
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-medium text-[var(--color-text)]">{efector?.nombre}</div>
            <div className="text-sm text-[var(--color-text-muted)] mt-1">
              CUC {efector?.cuc} · RNAS {efector?.rnas}
            </div>
            <div className="text-sm text-[var(--color-text-muted)]">
              {efector?.departamento}, Mendoza
            </div>
            <div className="mt-4 p-3 rounded-md bg-[var(--color-neutral-light)] text-sm">
              <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
                Prestaciones del período
              </div>
              <div>
                {factura.periodo} ·{" "}
                <span className="font-medium">{formatARS(factura.montoOriginal)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {(factura.notasCredito.length > 0 || factura.notasDebito.length > 0) && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              Notas vinculadas
            </CardTitle>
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

      {factura.pagosImputados.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="w-4 h-4" />
              Pagos aplicados a esta factura
            </CardTitle>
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
    </div>
  );
}
