"use client";

import { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EstadoFactura, EstadoComprobante, EstadoConvenio, EstadoPlanPago, EstadoCuota, EstadoExtracto, EstadoEncuentro } from "@/lib/types";

// ============================================================================
// BUTTON
// ============================================================================

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const base = "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const sizeCls = {
    sm: "h-8 px-3 text-sm",
    md: "h-10 px-4 text-sm",
    lg: "h-11 px-6 text-base",
  };
  const variantCls = {
    primary: "bg-[var(--color-primary)] text-[var(--color-primary-fg)] hover:bg-[var(--color-primary-hover)]",
    secondary: "bg-[var(--color-neutral-light)] text-[var(--color-text)] hover:bg-slate-200",
    ghost: "text-[var(--color-text)] hover:bg-[var(--color-neutral-light)]",
    danger: "bg-[var(--color-danger)] text-white hover:bg-red-800",
    outline: "border border-[var(--color-border-strong)] bg-white text-[var(--color-text)] hover:bg-slate-50",
  };
  return (
    <button
      className={cn(base, sizeCls[size], variantCls[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

// ============================================================================
// CARD
// ============================================================================

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-5 py-4 border-b border-[var(--color-border)]", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...rest }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("font-semibold text-base text-[var(--color-text)]", className)} {...rest}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...rest }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-[var(--color-text-muted)] mt-1", className)} {...rest}>
      {children}
    </p>
  );
}

export function CardContent({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-5 py-4", className)} {...rest}>
      {children}
    </div>
  );
}

// ============================================================================
// BADGE — for estados
// ============================================================================

export type BadgeTone =
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "purple"
  | "primary";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  info: "bg-[var(--color-info-light)] text-[var(--color-info)]",
  success: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  warning: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  danger: "bg-[var(--color-danger-light)] text-[var(--color-danger)]",
  neutral: "bg-[var(--color-neutral-light)] text-[var(--color-neutral)]",
  purple: "bg-[var(--color-purple-light)] text-[var(--color-purple)]",
  primary: "bg-[var(--color-primary-light)] text-[var(--color-primary-hover)]",
};

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

// Helpers for known estado mappings

const estadoFacturaLabels: Record<EstadoFactura, { label: string; tone: BadgeTone }> = {
  emitida: { label: "Emitida", tone: "info" },
  vencida: { label: "Vencida", tone: "warning" },
  pagada: { label: "Pagada", tone: "success" },
  parcialmente_pagada: { label: "Pago parcial", tone: "warning" },
  en_acuerdo: { label: "En acuerdo", tone: "purple" },
  en_boleta_deuda: { label: "Boleta de deuda", tone: "danger" },
  en_proceso_judicial: { label: "Judicial", tone: "danger" },
  en_embargo: { label: "Embargo", tone: "danger" },
  en_concurso_preventivo: { label: "Concurso", tone: "neutral" },
};

export function EstadoFacturaBadge({ estado }: { estado: EstadoFactura }) {
  const cfg = estadoFacturaLabels[estado];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const estadoComprobanteLabels: Record<EstadoComprobante, { label: string; tone: BadgeTone }> = {
  pendiente: { label: "Pendiente", tone: "warning" },
  imputado_total: { label: "Imputado", tone: "success" },
  imputado_parcial: { label: "Parcial", tone: "info" },
  rechazado: { label: "Rechazado", tone: "danger" },
};

export function EstadoComprobanteBadge({ estado }: { estado: EstadoComprobante }) {
  const cfg = estadoComprobanteLabels[estado];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const estadoConvenioLabels: Record<EstadoConvenio, { label: string; tone: BadgeTone }> = {
  vigente: { label: "Vigente", tone: "success" },
  vencido: { label: "Vencido", tone: "neutral" },
  cancelado: { label: "Cancelado", tone: "danger" },
};

export function EstadoConvenioBadge({ estado }: { estado: EstadoConvenio }) {
  const cfg = estadoConvenioLabels[estado];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const estadoPlanLabels: Record<EstadoPlanPago, { label: string; tone: BadgeTone }> = {
  solicitado: { label: "Solicitado", tone: "info" },
  aprobado: { label: "Aprobado", tone: "primary" },
  rechazado: { label: "Rechazado", tone: "danger" },
  en_curso: { label: "En curso", tone: "primary" },
  completado: { label: "Completado", tone: "success" },
  incumplido: { label: "Incumplido", tone: "danger" },
};

export function EstadoPlanBadge({ estado }: { estado: EstadoPlanPago }) {
  const cfg = estadoPlanLabels[estado];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const estadoCuotaLabels: Record<EstadoCuota, { label: string; tone: BadgeTone }> = {
  pendiente: { label: "Pendiente", tone: "neutral" },
  pagada: { label: "Pagada", tone: "success" },
  vencida: { label: "Vencida", tone: "danger" },
};

export function EstadoCuotaBadge({ estado }: { estado: EstadoCuota }) {
  const cfg = estadoCuotaLabels[estado];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const estadoExtractoLabels: Record<EstadoExtracto, { label: string; tone: BadgeTone }> = {
  sin_identificar: { label: "Sin identificar", tone: "warning" },
  identificado: { label: "Identificado", tone: "info" },
  parcialmente_imputado: { label: "Parcial", tone: "info" },
  totalmente_imputado: { label: "Imputado", tone: "success" },
};

export function EstadoExtractoBadge({ estado }: { estado: EstadoExtracto }) {
  const cfg = estadoExtractoLabels[estado];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const estadoEncuentroLabels: Record<EstadoEncuentro, { label: string; tone: BadgeTone }> = {
  cargado: { label: "Cargado", tone: "neutral" },
  auditado: { label: "Auditado", tone: "info" },
  validado: { label: "Validado", tone: "success" },
  ajustado: { label: "Ajustado", tone: "warning" },
  rechazado: { label: "Rechazado", tone: "danger" },
  excluido: { label: "Excluido", tone: "neutral" },
};

export function EstadoEncuentroBadge({ estado }: { estado: EstadoEncuentro }) {
  const cfg = estadoEncuentroLabels[estado];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

// ============================================================================
// TABLE
// ============================================================================

export function Table({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full text-sm", className)}>{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-[var(--color-neutral-light)] text-xs uppercase text-[var(--color-text-muted)] tracking-wider">
      {children}
    </thead>
  );
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-[var(--color-border)]">{children}</tbody>;
}

export function TR({
  className,
  onClick,
  children,
}: {
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <tr
      className={cn(
        onClick && "cursor-pointer hover:bg-slate-50 transition-colors",
        className,
      )}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

export function TH({
  className,
  children,
  align,
}: {
  className?: string;
  children?: ReactNode;
  align?: "left" | "right" | "center";
}) {
  return (
    <th
      className={cn(
        "px-4 py-3 font-semibold",
        align === "right" && "text-right",
        align === "center" && "text-center",
        !align && "text-left",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function TD({
  className,
  children,
  align,
  colSpan,
}: {
  className?: string;
  children?: ReactNode;
  align?: "left" | "right" | "center";
  colSpan?: number;
}) {
  return (
    <td
      className={cn(
        "px-4 py-3",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
      colSpan={colSpan}
    >
      {children}
    </td>
  );
}

// ============================================================================
// STAT TILE
// ============================================================================

interface StatProps {
  label: string;
  value: string;
  hint?: string;
  trend?: { value: string; positive: boolean };
  icon?: ReactNode;
  tone?: "default" | "warning" | "danger" | "success" | "primary";
}

export function Stat({ label, value, hint, trend, icon, tone = "default" }: StatProps) {
  const toneCls = {
    default: "text-[var(--color-text)]",
    warning: "text-[var(--color-warning)]",
    danger: "text-[var(--color-danger)]",
    success: "text-[var(--color-success)]",
    primary: "text-[var(--color-primary)]",
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-medium">
            {label}
          </div>
          <div className={cn("text-2xl font-semibold mt-2", toneCls[tone])}>
            {value}
          </div>
          {hint && (
            <div className="text-xs text-[var(--color-text-muted)] mt-1">{hint}</div>
          )}
          {trend && (
            <div
              className={cn(
                "text-xs mt-2 font-medium",
                trend.positive
                  ? "text-[var(--color-success)]"
                  : "text-[var(--color-danger)]",
              )}
            >
              {trend.positive ? "↑" : "↓"} {trend.value}
            </div>
          )}
        </div>
        {icon && <div className="text-[var(--color-text-subtle)]">{icon}</div>}
      </div>
    </Card>
  );
}

// ============================================================================
// INPUT / SELECT / TEXTAREA
// ============================================================================

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm",
        "placeholder:text-[var(--color-text-subtle)]",
        "focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm",
        "focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[80px] w-full rounded-md border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm",
        "placeholder:text-[var(--color-text-subtle)]",
        "focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]",
        className,
      )}
      {...props}
    />
  );
}

export function Label({
  className,
  children,
  htmlFor,
}: {
  className?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("block text-sm font-medium text-[var(--color-text)] mb-1.5", className)}
    >
      {children}
    </label>
  );
}

// ============================================================================
// EMPTY STATE / LOADING
// ============================================================================

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && <div className="text-[var(--color-text-subtle)] mb-3">{icon}</div>}
      <p className="text-base font-medium text-[var(--color-text)]">{title}</p>
      {description && (
        <p className="text-sm text-[var(--color-text-muted)] mt-1 max-w-md">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ============================================================================
// PROGRESS BAR (simple)
// ============================================================================

export function Progress({ value, tone = "primary" }: { value: number; tone?: "primary" | "warning" | "danger" | "success" }) {
  const colorCls = {
    primary: "bg-[var(--color-primary)]",
    warning: "bg-[var(--color-warning)]",
    danger: "bg-[var(--color-danger)]",
    success: "bg-[var(--color-success)]",
  };
  return (
    <div className="h-2 w-full bg-[var(--color-neutral-light)] rounded-full overflow-hidden">
      <div
        className={cn("h-full transition-all", colorCls[tone])}
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}

// ============================================================================
// DIVIDER, SECTION
// ============================================================================

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6 pb-4 border-b border-[var(--color-border)]">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">{title}</h1>
        {description && (
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

// ============================================================================
// DIALOG / MODAL
// ============================================================================

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}

export function DialogContent({
  className,
  children,
  size = "md",
}: {
  className?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizeCls = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        className={cn(
          "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full",
          "bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-xl",
          "max-h-[90vh] overflow-y-auto",
          sizeCls[size],
          className,
        )}
      >
        {children}
        <DialogPrimitive.Close
          className="absolute top-4 right-4 w-7 h-7 rounded-md hover:bg-[var(--color-neutral-light)] flex items-center justify-center text-[var(--color-text-muted)] transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "px-6 py-4 border-b border-[var(--color-border)] pr-12",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function DialogTitle({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <DialogPrimitive.Title
      className={cn("font-semibold text-lg text-[var(--color-text)]", className)}
    >
      {children}
    </DialogPrimitive.Title>
  );
}

export function DialogDescription({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <DialogPrimitive.Description
      className={cn("text-sm text-[var(--color-text-muted)] mt-1", className)}
    >
      {children}
    </DialogPrimitive.Description>
  );
}

export function DialogBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("px-6 py-4", className)}>{children}</div>;
}

export function DialogFooter({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "px-6 py-4 border-t border-[var(--color-border)] flex items-center justify-end gap-2 bg-[var(--color-neutral-light)]/50",
        className,
      )}
    >
      {children}
    </div>
  );
}

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
