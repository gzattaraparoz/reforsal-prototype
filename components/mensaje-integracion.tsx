"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  Button,
  Badge,
  type BadgeTone,
} from "./ui";
import { formatDateTime } from "@/lib/utils";
import type { MensajeIntegracion, SistemaExterno, ResultadoIntegracion } from "@/lib/types";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  XCircle,
  Copy,
  Download,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// Helpers de etiquetas y colores
// ============================================================================

const sistemaLabels: Record<SistemaExterno, string> = {
  hsi: "HSI",
  sidico: "SIDICO",
  arca: "ARCA",
  interbanking: "Interbanking",
  gde: "GDE",
  banco_nacion: "Banco Nación",
  banco_supervielle: "Banco Supervielle",
};

const sistemaTones: Record<SistemaExterno, BadgeTone> = {
  hsi: "info",
  sidico: "purple",
  arca: "primary",
  interbanking: "neutral",
  gde: "warning",
  banco_nacion: "primary",
  banco_supervielle: "purple",
};

const resultadoTones: Record<ResultadoIntegracion, BadgeTone> = {
  ok: "success",
  error: "danger",
  pendiente: "warning",
};

const resultadoLabels: Record<ResultadoIntegracion, string> = {
  ok: "OK",
  error: "Error",
  pendiente: "Pendiente",
};

export function SistemaBadge({ sistema }: { sistema: SistemaExterno }) {
  return <Badge tone={sistemaTones[sistema]}>{sistemaLabels[sistema]}</Badge>;
}

export function ResultadoIcon({ resultado }: { resultado: ResultadoIntegracion }) {
  if (resultado === "ok")
    return <CheckCircle2 className="w-4 h-4 text-[var(--color-success)]" />;
  if (resultado === "error")
    return <XCircle className="w-4 h-4 text-[var(--color-danger)]" />;
  return <Clock className="w-4 h-4 text-[var(--color-warning)]" />;
}

export function DireccionIcon({ direccion }: { direccion: "entrada" | "salida" }) {
  if (direccion === "entrada")
    return (
      <span title="Mensaje entrante" className="inline-flex items-center gap-1 text-[var(--color-info)]">
        <ArrowDownLeft className="w-3.5 h-3.5" />
        <span className="text-xs">Entrada</span>
      </span>
    );
  return (
    <span title="Mensaje saliente" className="inline-flex items-center gap-1 text-[var(--color-purple)]">
      <ArrowUpRight className="w-3.5 h-3.5" />
      <span className="text-xs">Salida</span>
    </span>
  );
}

// ============================================================================
// Lista compacta de mensajes (uso contextual en detalles)
// ============================================================================

export function MensajesIntegracionLista({
  mensajes,
  emptyText,
}: {
  mensajes: MensajeIntegracion[];
  emptyText?: string;
}) {
  const [openMensaje, setOpenMensaje] = useState<MensajeIntegracion | null>(null);

  if (mensajes.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">
        {emptyText ?? "No hay mensajes de integración registrados."}
      </div>
    );
  }

  return (
    <>
      <div className="divide-y divide-[var(--color-border)]">
        {mensajes.map((m) => (
          <button
            key={m.id}
            onClick={() => setOpenMensaje(m)}
            className="w-full text-left px-4 py-3 hover:bg-[var(--color-neutral-light)] transition-colors flex items-start gap-3"
          >
            <div className="shrink-0 mt-0.5">
              <ResultadoIcon resultado={m.resultado} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <SistemaBadge sistema={m.sistema} />
                <DireccionIcon direccion={m.direccion} />
                <span className="text-xs text-[var(--color-text-muted)]">·</span>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {formatDateTime(m.fecha)}
                </span>
                {m.duracionMs !== undefined && (
                  <>
                    <span className="text-xs text-[var(--color-text-muted)]">·</span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {m.duracionMs}ms
                    </span>
                  </>
                )}
              </div>
              <div className="text-sm font-medium text-[var(--color-text)]">
                {m.operacion}
              </div>
              {m.errorMensaje && (
                <div className="text-xs text-[var(--color-danger)] mt-1 italic">
                  {m.errorMensaje}
                </div>
              )}
            </div>
            <div className="shrink-0 text-xs text-[var(--color-text-subtle)] uppercase font-medium">
              {m.formato}
            </div>
          </button>
        ))}
      </div>

      <MensajeIntegracionDialog
        mensaje={openMensaje}
        open={openMensaje !== null}
        onOpenChange={(o) => !o && setOpenMensaje(null)}
      />
    </>
  );
}

// ============================================================================
// Dialog con el detalle completo del mensaje (payload)
// ============================================================================

export function MensajeIntegracionDialog({
  mensaje,
  open,
  onOpenChange,
}: {
  mensaje: MensajeIntegracion | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!mensaje) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(mensaje.payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([mensaje.payload], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mensaje.sistema}-${mensaje.id}.${mensaje.formato}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <SistemaBadge sistema={mensaje.sistema} />
            <DireccionIcon direccion={mensaje.direccion} />
            <Badge tone={resultadoTones[mensaje.resultado]}>
              {resultadoLabels[mensaje.resultado]}
            </Badge>
            <span className="text-xs uppercase tracking-wider text-[var(--color-text-subtle)]">
              {mensaje.formato}
            </span>
          </div>
          <DialogTitle>{mensaje.operacion}</DialogTitle>
          <DialogDescription>
            {formatDateTime(mensaje.fecha)}
            {mensaje.duracionMs !== undefined && ` · Duración ${mensaje.duracionMs}ms`}
            {mensaje.entidadLabel && ` · ${mensaje.entidadLabel}`}
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="space-y-4">
          {mensaje.errorMensaje && (
            <div className="rounded-md bg-[var(--color-danger-light)] p-3 flex gap-2.5">
              <AlertCircle className="w-4 h-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-[var(--color-danger)] mb-0.5">
                  Error de procesamiento
                </div>
                <div className="text-xs text-[var(--color-text)]">
                  {mensaje.errorMensaje}
                </div>
              </div>
            </div>
          )}

          {mensaje.usuario && (
            <div className="text-xs text-[var(--color-text-muted)]">
              Disparado por: <span className="font-medium text-[var(--color-text)]">{mensaje.usuario}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-medium">
                Payload ({mensaje.formato.toUpperCase()})
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopy}
                  className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] px-2 py-1 rounded hover:bg-[var(--color-neutral-light)] inline-flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  {copied ? "Copiado" : "Copiar"}
                </button>
                <button
                  onClick={handleDownload}
                  className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] px-2 py-1 rounded hover:bg-[var(--color-neutral-light)] inline-flex items-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  Descargar
                </button>
              </div>
            </div>
            <pre
              className={cn(
                "font-mono text-xs bg-[var(--color-neutral-light)] border border-[var(--color-border)] rounded-md p-4 overflow-auto max-h-[60vh]",
                "whitespace-pre",
              )}
            >
              {mensaje.payload}
            </pre>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
