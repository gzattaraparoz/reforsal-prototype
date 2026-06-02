"use client";

import { useMemo } from "react";
import { useReforsal } from "@/lib/context";
import { formatARS } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  Button,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
} from "./ui";
import { AlertTriangle, Send } from "lucide-react";
import type { RemitoHSI } from "@/lib/types";

interface Props {
  remitos: RemitoHSI[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function PreviewEmisionMasivaDialog({ remitos, open, onOpenChange, onConfirm }: Props) {
  const { getObraSocial, getEfector } = useReforsal();

  // Agrupado por financiador
  const porFinanciador = useMemo(() => {
    const map = new Map<string, { cantidad: number; monto: number; encuentros: number }>();
    for (const r of remitos) {
      const cur = map.get(r.obraSocialId) ?? { cantidad: 0, monto: 0, encuentros: 0 };
      cur.cantidad += 1;
      cur.monto += r.montoTotal;
      cur.encuentros += r.cantidadEncuentros;
      map.set(r.obraSocialId, cur);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].monto - a[1].monto);
  }, [remitos]);

  const totalMonto = remitos.reduce((s, r) => s + r.montoTotal, 0);
  const totalEncuentros = remitos.reduce((s, r) => s + r.cantidadEncuentros, 0);

  const handleConfirm = () => {
    onConfirm();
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
              <DialogTitle>Confirmar emisión masiva de facturas</DialogTitle>
              <DialogDescription>
                Está por emitir {remitos.length} facturas electrónicas en una sola operación.
                Esta acción es irreversible.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <DialogBody className="space-y-4">
          {/* Resumen general */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-md border border-[var(--color-border)] p-3 text-center">
              <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                Facturas
              </div>
              <div className="text-2xl font-semibold text-[var(--color-text)] mt-1">
                {remitos.length}
              </div>
            </div>
            <div className="rounded-md border border-[var(--color-border)] p-3 text-center">
              <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                Encuentros
              </div>
              <div className="text-2xl font-semibold text-[var(--color-text)] mt-1">
                {totalEncuentros}
              </div>
            </div>
            <div className="rounded-md border border-[var(--color-border)] p-3 text-center bg-[var(--color-primary-light)]/40">
              <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                Monto total
              </div>
              <div className="text-lg font-semibold text-[var(--color-primary-hover)] mt-1">
                {formatARS(totalMonto)}
              </div>
            </div>
          </div>

          {/* Agrupación por financiador */}
          <div>
            <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-medium mb-2">
              Detalle por financiador
            </div>
            <div className="rounded-md border border-[var(--color-border)] overflow-hidden">
              <Table>
                <THead>
                  <TR>
                    <TH>Financiador</TH>
                    <TH align="center">Facturas</TH>
                    <TH align="center">Encuentros</TH>
                    <TH align="right">Monto</TH>
                  </TR>
                </THead>
                <TBody>
                  {porFinanciador.map(([osId, data]) => {
                    const os = getObraSocial(osId);
                    return (
                      <TR key={osId}>
                        <TD className="text-sm font-medium">{os?.nombreCorto}</TD>
                        <TD align="center" className="text-sm">{data.cantidad}</TD>
                        <TD align="center" className="text-sm">{data.encuentros}</TD>
                        <TD align="right" className="text-sm font-medium">
                          {formatARS(data.monto)}
                        </TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            </div>
          </div>

          {/* Detalle de remitos */}
          <details className="rounded-md border border-[var(--color-border)] overflow-hidden">
            <summary className="px-4 py-2.5 bg-[var(--color-neutral-light)]/50 cursor-pointer text-sm font-medium hover:bg-[var(--color-neutral-light)]">
              Ver detalle de los {remitos.length} remitos
            </summary>
            <Table>
              <THead>
                <TR>
                  <TH>Remito</TH>
                  <TH>Efector</TH>
                  <TH>Financiador</TH>
                  <TH>Período</TH>
                  <TH align="right">Monto</TH>
                </TR>
              </THead>
              <TBody>
                {remitos.map((r) => {
                  const ef = getEfector(r.efectorId);
                  const os = getObraSocial(r.obraSocialId);
                  return (
                    <TR key={r.id}>
                      <TD className="font-mono text-xs">{r.numero}</TD>
                      <TD className="text-sm">{ef?.nombre}</TD>
                      <TD className="text-sm">{os?.nombreCorto}</TD>
                      <TD className="text-sm">{r.periodo}</TD>
                      <TD align="right" className="text-sm">
                        {formatARS(r.montoTotal)}
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          </details>

          <div className="rounded-md bg-[var(--color-warning-light)] p-3 flex gap-2.5 text-sm">
            <AlertTriangle className="w-4 h-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
            <div>
              <div className="font-medium text-[var(--color-warning)] mb-0.5">
                Acción no reversible
              </div>
              <div className="text-xs text-[var(--color-text-muted)]">
                Las {remitos.length} facturas se emitirán secuencialmente en ARCA. Para corregir
                errores posteriormente deberá emitir notas de crédito individuales.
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
            Confirmar y emitir {remitos.length} facturas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
