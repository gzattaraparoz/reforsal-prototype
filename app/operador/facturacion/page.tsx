"use client";

import { useReforsal } from "@/lib/context";
import { formatARS, formatDate } from "@/lib/utils";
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
  Button,
} from "@/components/ui";
import { FileText, CheckCircle2, Clock, Send } from "lucide-react";
import { useState } from "react";
import { PreviewEmisionDialog } from "@/components/preview-emision-dialog";
import { PreviewEmisionMasivaDialog } from "@/components/preview-emision-masiva-dialog";

export default function FacturacionPage() {
  const { remitos, getObraSocial, getEfector, emitirFacturaDesdeRemito } = useReforsal();
  const [feedback, setFeedback] = useState<{ remitoId: string; msg: string } | null>(null);
  const [previewRemitoId, setPreviewRemitoId] = useState<string | null>(null);
  const [previewMasivo, setPreviewMasivo] = useState(false);

  const remitosValidados = remitos.filter((r) => r.estadoHSI === "validado");
  const remitosAuditando = remitos.filter((r) => r.estadoHSI === "auditado");
  const remitosCreados = remitos.filter((r) => r.estadoHSI === "creado");
  const remitosFacturados = remitos.filter((r) => r.estadoHSI === "facturado");

  const totalAFacturar = remitosValidados.reduce((s, r) => s + r.montoTotal, 0);
  const totalEncuentrosAFacturar = remitosValidados.reduce(
    (s, r) => s + r.cantidadEncuentros,
    0,
  );

  const handleConfirmEmision = (remitoId: string) => {
    emitirFacturaDesdeRemito(remitoId);
    setFeedback({ remitoId, msg: "Factura emitida correctamente vía ARCA (WSFE)." });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleConfirmEmisionMasiva = () => {
    const cantidad = remitosValidados.length;
    remitosValidados.forEach((r) => emitirFacturaDesdeRemito(r.id));
    setFeedback({
      remitoId: "all",
      msg: `${cantidad} facturas emitidas correctamente.`,
    });
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Facturación"
        description="Remitos validados en HSI listos para emisión de factura electrónica vía ARCA."
        actions={
          remitosValidados.length > 0 ? (
            <Button onClick={() => setPreviewMasivo(true)}>
              <Send className="w-4 h-4" />
              Emitir {remitosValidados.length} facturas
            </Button>
          ) : null
        }
      />

      {feedback && (
        <div className="mb-6 p-4 rounded-md bg-[var(--color-success-light)] border border-[var(--color-success)]/20 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[var(--color-success)]" />
          <span className="text-sm text-[var(--color-success)]">{feedback.msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Validados (listos)"
          value={String(remitosValidados.length)}
          hint={`${totalEncuentrosAFacturar} encuentros · ${formatARS(totalAFacturar)}`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="success"
        />
        <Stat
          label="En auditoría"
          value={String(remitosAuditando.length)}
          hint="Esperando respuesta del financiador"
          icon={<Clock className="w-5 h-5" />}
          tone="warning"
        />
        <Stat
          label="Recién creados"
          value={String(remitosCreados.length)}
          hint="Cargados por el efector"
          icon={<FileText className="w-5 h-5" />}
        />
        <Stat
          label="Facturados (período)"
          value={String(remitosFacturados.length)}
          hint="Con factura vinculada en HSI"
          tone="primary"
        />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Remitos validados pendientes de facturación</CardTitle>
          <CardDescription>
            La emisión genera la factura electrónica en ARCA (WSFE) y vincula el remito en HSI vía X-Road.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {remitosValidados.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--color-text-muted)]">
              No hay remitos validados pendientes de facturación en este momento.
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Remito HSI</TH>
                  <TH>Efector</TH>
                  <TH>Financiador</TH>
                  <TH>Período</TH>
                  <TH align="center">Encuentros</TH>
                  <TH align="right">Monto</TH>
                  <TH>Validado</TH>
                  <TH align="right">Acción</TH>
                </TR>
              </THead>
              <TBody>
                {remitosValidados.map((r) => {
                  const efector = getEfector(r.efectorId);
                  const os = getObraSocial(r.obraSocialId);
                  return (
                    <TR
                      key={r.id}
                      onClick={() => {
                        window.location.href = `/operador/facturacion/${r.id}`;
                      }}
                    >
                      <TD>
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                          <span className="font-mono text-xs text-[var(--color-primary)]">
                            {r.numero}
                          </span>
                        </div>
                      </TD>
                      <TD className="text-sm">{efector?.nombre}</TD>
                      <TD className="text-sm">{os?.nombreCorto}</TD>
                      <TD className="text-sm">{r.periodo}</TD>
                      <TD align="center" className="text-sm">
                        {r.cantidadEncuentros}
                      </TD>
                      <TD align="right" className="font-medium text-sm">
                        {formatARS(r.montoTotal)}
                      </TD>
                      <TD className="text-sm">
                        {r.fechaValidacion && formatDate(r.fechaValidacion)}
                      </TD>
                      <TD align="right">
                        <span onClick={(e) => e.stopPropagation()} className="inline-block">
                          <Button size="sm" onClick={() => setPreviewRemitoId(r.id)}>
                            Emitir factura
                          </Button>
                        </span>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Otros remitos en HSI</CardTitle>
          <CardDescription>
            Remitos en auditoría, recién creados o ya facturados. Solo lectura.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                <TH>Remito</TH>
                <TH>Efector</TH>
                <TH>Financiador</TH>
                <TH>Período</TH>
                <TH align="center">Encuentros</TH>
                <TH align="right">Monto</TH>
                <TH>Estado HSI</TH>
              </TR>
            </THead>
            <TBody>
              {[...remitosAuditando, ...remitosCreados, ...remitosFacturados].map((r) => {
                const efector = getEfector(r.efectorId);
                const os = getObraSocial(r.obraSocialId);
                const toneByEstado = {
                  creado: "neutral" as const,
                  auditado: "warning" as const,
                  validado: "info" as const,
                  facturado: "success" as const,
                };
                return (
                  <TR
                    key={r.id}
                    onClick={() => {
                      window.location.href = `/operador/facturacion/${r.id}`;
                    }}
                  >
                    <TD className="font-mono text-xs">{r.numero}</TD>
                    <TD className="text-sm">{efector?.nombre}</TD>
                    <TD className="text-sm">{os?.nombreCorto}</TD>
                    <TD className="text-sm">{r.periodo}</TD>
                    <TD align="center" className="text-sm">
                      {r.cantidadEncuentros}
                    </TD>
                    <TD align="right" className="text-sm">
                      {formatARS(r.montoTotal)}
                    </TD>
                    <TD>
                      <Badge tone={toneByEstado[r.estadoHSI]}>
                        {r.estadoHSI === "creado" && "Recién creado"}
                        {r.estadoHSI === "auditado" && "En auditoría"}
                        {r.estadoHSI === "validado" && "Validado"}
                        {r.estadoHSI === "facturado" && "Facturado"}
                      </Badge>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </CardContent>
      </Card>

      <PreviewEmisionDialog
        remitoId={previewRemitoId}
        open={previewRemitoId !== null}
        onOpenChange={(o) => !o && setPreviewRemitoId(null)}
        onConfirm={handleConfirmEmision}
      />

      <PreviewEmisionMasivaDialog
        remitos={remitosValidados}
        open={previewMasivo}
        onOpenChange={setPreviewMasivo}
        onConfirm={handleConfirmEmisionMasiva}
      />
    </div>
  );
}
