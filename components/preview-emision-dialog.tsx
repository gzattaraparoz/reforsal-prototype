"use client";

import { useMemo } from "react";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  Badge,
  Button,
  EstadoEncuentroBadge,
} from "./ui";
import {
  AlertTriangle,
  Building2,
  Hospital,
  Calendar,
  FileText,
  CheckCircle2,
  XCircle,
  Send,
} from "lucide-react";

interface Props {
  remitoId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (remitoId: string) => void;
}

export function PreviewEmisionDialog({ remitoId, open, onOpenChange, onConfirm }: Props) {
  const { getRemito, getEncuentrosForRemito, getObraSocial, getEfector, facturas } =
    useReforsal();

  const remito = remitoId ? getRemito(remitoId) : null;
  const os = remito ? getObraSocial(remito.obraSocialId) : null;
  const efector = remito ? getEfector(remito.efectorId) : null;
  const encuentros = remito ? getEncuentrosForRemito(remito.id) : [];

  const stats = useMemo(() => {
    const validados = encuentros.filter((e) => e.estado === "validado");
    const excluidos = encuentros.filter(
      (e) => e.estado === "rechazado" || e.estado === "excluido",
    );
    const ajustados = encuentros.filter((e) => e.estado === "ajustado");
    return {
      validados,
      excluidos,
      ajustados,
      montoFacturable: validados.reduce((s, e) => s + e.monto, 0),
      montoExcluido: excluidos.reduce((s, e) => s + e.monto, 0),
      montoAjustado: ajustados.reduce((s, e) => s + e.monto, 0),
    };
  }, [encuentros]);

  if (!remito || !os || !efector) return null;

  // Datos calculados para la factura propuesta
  const numeroPropuesto = `0001-${String(13000 + facturas.length).padStart(8, "0")}`;
  const fechaEmision = new Date();
  const fechaVencimiento = new Date(fechaEmision);
  fechaVencimiento.setDate(fechaVencimiento.getDate() + os.plazoPagoDias);

  const handleConfirm = () => {
    onConfirm(remito.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md bg-[var(--color-warning-light)] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[var(--color-warning)]" />
            </div>
            <div>
              <DialogTitle>Confirmar emisión de factura</DialogTitle>
              <DialogDescription>
                Revise los datos antes de confirmar. Esta acción es irreversible: una vez emitida,
                la factura queda registrada en ARCA y el remito se vincula automáticamente en HSI.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <DialogBody className="space-y-5">
          {/* Factura a generar */}
          <div>
            <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-medium mb-2">
              Factura a generar
            </div>
            <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-neutral-light)]/50 p-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <div className="text-xs text-[var(--color-text-muted)]">Número propuesto</div>
                  <div className="font-mono font-medium text-[var(--color-text)]">
                    {numeroPropuesto}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--color-text-muted)]">Tipo</div>
                  <div className="font-medium text-[var(--color-text)]">Factura B</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--color-text-muted)]">Emisión</div>
                  <div className="font-medium text-[var(--color-text)] flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[var(--color-text-muted)]" />
                    {formatDate(fechaEmision)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--color-text-muted)]">Vencimiento</div>
                  <div className="font-medium text-[var(--color-text)]">
                    {formatDate(fechaVencimiento)}
                  </div>
                  <div className="text-[10px] text-[var(--color-text-muted)]">
                    Plazo {os.plazoPagoDias} días
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Financiador y efector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-md border border-[var(--color-border)] p-3 text-sm">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
                <Building2 className="w-3 h-3" />
                Financiador
              </div>
              <div className="font-medium text-[var(--color-text)]">{os.nombreCorto}</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">CUIT {os.cuit}</div>
            </div>
            <div className="rounded-md border border-[var(--color-border)] p-3 text-sm">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
                <Hospital className="w-3 h-3" />
                Efector
              </div>
              <div className="font-medium text-[var(--color-text)]">{efector.nombre}</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                CUC {efector.cuc} · RNAS {efector.rnas}
              </div>
            </div>
          </div>

          {/* Remito de origen */}
          <div className="rounded-md border border-[var(--color-border)] p-3 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[var(--color-text-muted)]" />
                <span className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                  Remito origen
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm">{remito.numero}</span>
                <span className="text-xs text-[var(--color-text-muted)]">·</span>
                <span className="text-sm">{remito.periodo}</span>
                <span className="text-xs text-[var(--color-text-muted)]">·</span>
                <span className="text-sm">{encuentros.length} encuentros cargados</span>
              </div>
            </div>
          </div>

          {/* Resumen económico */}
          <div>
            <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-medium mb-2">
              Resumen económico
            </div>
            <div className="rounded-md border border-[var(--color-border)] divide-y divide-[var(--color-border)]">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-success)]" />
                  <span className="text-sm">
                    Encuentros a facturar (validados)
                  </span>
                  <Badge tone="success">{stats.validados.length}</Badge>
                </div>
                <span className="font-medium text-sm">{formatARS(stats.montoFacturable)}</span>
              </div>

              {stats.ajustados.length > 0 && (
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[var(--color-warning)]" />
                    <span className="text-sm">Encuentros ajustados por auditoría</span>
                    <Badge tone="warning">{stats.ajustados.length}</Badge>
                  </div>
                  <span className="text-sm text-[var(--color-text-muted)]">
                    {formatARS(stats.montoAjustado)} · facturados con ajuste
                  </span>
                </div>
              )}

              {stats.excluidos.length > 0 && (
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-[var(--color-danger)]" />
                    <span className="text-sm">Encuentros excluidos (no se facturan)</span>
                    <Badge tone="danger">{stats.excluidos.length}</Badge>
                  </div>
                  <span className="text-sm text-[var(--color-text-muted)]">
                    {formatARS(stats.montoExcluido)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between px-4 py-3 bg-[var(--color-primary-light)]/50">
                <span className="text-sm font-semibold text-[var(--color-text)]">
                  Monto total de la factura
                </span>
                <span className="text-lg font-semibold text-[var(--color-primary-hover)]">
                  {formatARS(stats.montoFacturable)}
                </span>
              </div>
            </div>
          </div>

          {/* Aviso de irreversibilidad */}
          <div className="rounded-md bg-[var(--color-warning-light)] p-3 flex gap-2.5 text-sm">
            <AlertTriangle className="w-4 h-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
            <div className="text-[var(--color-text)]">
              <div className="font-medium text-[var(--color-warning)] mb-0.5">
                Acción no reversible
              </div>
              <div className="text-xs text-[var(--color-text-muted)]">
                Al confirmar, se emitirá la factura electrónica en ARCA (WSFE) y el remito en HSI
                pasará a estado <strong>FACTURADO</strong>. Para corregir errores posteriormente
                deberá emitir una nota de crédito.
              </div>
            </div>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm}>
            <Send className="w-4 h-4" />
            Confirmar y emitir factura
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
