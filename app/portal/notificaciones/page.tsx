"use client";

import Link from "next/link";
import { useReforsal } from "@/lib/context";
import { formatDateTime } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
} from "@/components/ui";
import {
  Bell,
  FileText,
  AlertCircle,
  CheckCircle2,
  Tag,
  ClipboardList,
  Gavel,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconByTipo = {
  factura_emitida: FileText,
  vencimiento_proximo: AlertCircle,
  comprobante_imputado: CheckCircle2,
  plan_aprobado: ClipboardList,
  convenio_disponible: Tag,
  boleta_deuda: Gavel,
  factura_vencida: AlertCircle,
} as const;

const toneByTipo = {
  factura_emitida: "info",
  vencimiento_proximo: "warning",
  comprobante_imputado: "success",
  plan_aprobado: "primary",
  convenio_disponible: "purple",
  boleta_deuda: "danger",
  factura_vencida: "warning",
} as const;

export default function NotificacionesPage() {
  const { obraSocialActivaId, getNotificacionesObraSocial, marcarNotificacionLeida } =
    useReforsal();
  const osId = obraSocialActivaId ?? "os-osep";
  const notifs = getNotificacionesObraSocial(osId);
  const noLeidas = notifs.filter((n) => !n.leida);

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text)]">Notificaciones</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Actualizaciones sobre sus facturas, pagos, planes y convenios.
          </p>
        </div>
        {noLeidas.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              noLeidas.forEach((n) => marcarNotificacionLeida(n.id));
            }}
          >
            Marcar todas como leídas
          </Button>
        )}
      </div>

      {notifs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="w-8 h-8 mx-auto text-[var(--color-text-subtle)] mb-3" />
            <div className="text-base font-medium text-[var(--color-text)]">
              Sin notificaciones
            </div>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">
              Cuando haya novedades, se mostrarán aquí.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifs.map((n) => {
            const Icon = iconByTipo[n.tipo] ?? Bell;
            const tone = toneByTipo[n.tipo] ?? "neutral";
            const link = n.relacionadoConTipo === "factura"
              ? `/portal/facturas/${n.relacionadoConId}`
              : n.relacionadoConTipo === "comprobante"
                ? "/portal/comprobantes"
                : n.relacionadoConTipo === "plan"
                  ? "/portal/planes-pago"
                  : "/portal";
            return (
              <Card
                key={n.id}
                className={cn(
                  "transition-colors hover:bg-slate-50",
                  !n.leida && "border-l-4 border-l-[var(--color-primary)]",
                )}
              >
                <CardContent>
                  <Link
                    href={link}
                    onClick={() => marcarNotificacionLeida(n.id)}
                    className="flex items-start gap-4"
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-md flex items-center justify-center shrink-0",
                        tone === "info" && "bg-[var(--color-info-light)] text-[var(--color-info)]",
                        tone === "warning" && "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
                        tone === "danger" && "bg-[var(--color-danger-light)] text-[var(--color-danger)]",
                        tone === "success" && "bg-[var(--color-success-light)] text-[var(--color-success)]",
                        tone === "primary" && "bg-[var(--color-primary-light)] text-[var(--color-primary-hover)]",
                        tone === "purple" && "bg-[var(--color-purple-light)] text-[var(--color-purple)]",
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="font-medium text-[var(--color-text)]">{n.titulo}</div>
                        {!n.leida && <Badge tone="primary">Nueva</Badge>}
                      </div>
                      <div className="text-sm text-[var(--color-text-muted)]">{n.mensaje}</div>
                      <div className="text-xs text-[var(--color-text-subtle)] mt-1.5">
                        {formatDateTime(n.fecha)}
                      </div>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
