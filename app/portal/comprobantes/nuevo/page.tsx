"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
  Select,
  Label,
  Button,
  Textarea,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Badge,
} from "@/components/ui";
import { ChevronLeft, Upload, FileCheck2, AlertCircle, CheckCircle2 } from "lucide-react";

export default function NuevoComprobantePage() {
  const router = useRouter();
  const { obraSocialActivaId, getFacturasObraSocial, cargarComprobante } = useReforsal();
  const osId = obraSocialActivaId ?? "os-osep";
  const facturasPendientes = getFacturasObraSocial(osId).filter(
    (f) => f.saldoActual > 0,
  );

  const [archivo, setArchivo] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [fechaPago, setFechaPago] = useState(new Date().toISOString().split("T")[0]);
  const [numeroComprobante, setNumeroComprobante] = useState("");
  const [monto, setMonto] = useState<string>("");
  const [banco, setBanco] = useState<"nacion" | "supervielle">("nacion");
  const [observaciones, setObservaciones] = useState("");
  const [facturasSeleccionadas, setFacturasSeleccionadas] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  const totalSeleccionado = useMemo(
    () =>
      facturasPendientes
        .filter((f) => facturasSeleccionadas.has(f.id))
        .reduce((s, f) => s + f.saldoActual, 0),
    [facturasPendientes, facturasSeleccionadas],
  );

  const montoNum = parseFloat(monto) || 0;
  const diferencia = montoNum - totalSeleccionado;

  const toggleFactura = (id: string) => {
    setFacturasSeleccionadas((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (f) setArchivo(f);
  };

  const handleSubmit = () => {
    cargarComprobante({
      fechaPago: new Date(fechaPago).toISOString(),
      numeroComprobante,
      monto: montoNum,
      bancoOrigen: banco,
      obraSocialId: osId,
      facturasImputadas: Array.from(facturasSeleccionadas).map((id) => {
        const f = facturasPendientes.find((x) => x.id === id);
        return { facturaId: id, monto: f?.saldoActual ?? 0 };
      }),
      observaciones: observaciones || undefined,
    });
    setSubmitted(true);
    setTimeout(() => router.push("/portal/comprobantes"), 1800);
  };

  const valido =
    archivo && numeroComprobante.length > 0 && montoNum > 0 && fechaPago;

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-[var(--color-success)] mx-auto mb-4" />
            <div className="text-lg font-semibold text-[var(--color-text)]">
              Comprobante cargado correctamente
            </div>
            <p className="text-sm text-[var(--color-text-muted)] mt-2 max-w-md mx-auto">
              El comprobante {numeroComprobante} por {formatARS(montoNum)} fue recibido y está
              pendiente de imputación por el equipo de Tesorería de REFORSAL.
            </p>
            <p className="text-xs text-[var(--color-text-subtle)] mt-3">
              Redirigiendo al listado de comprobantes...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <Link
        href="/portal/comprobantes"
        className="inline-flex items-center gap-1 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-4"
      >
        <ChevronLeft className="w-4 h-4" />
        Mis comprobantes
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          Cargar comprobante de pago
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Registre la transferencia realizada e indique las facturas que desea cancelar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Archivo */}
          <Card>
            <CardHeader>
              <CardTitle>1. Comprobante</CardTitle>
              <CardDescription>
                Adjunte el comprobante de transferencia (PDF, imagen).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]/50" : "border-[var(--color-border-strong)]"}`}
              >
                {archivo ? (
                  <div className="flex items-center justify-center gap-3 text-sm">
                    <FileCheck2 className="w-5 h-5 text-[var(--color-success)]" />
                    <div className="text-left">
                      <div className="font-medium text-[var(--color-text)]">
                        {archivo.name}
                      </div>
                      <div className="text-xs text-[var(--color-text-muted)]">
                        {(archivo.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setArchivo(null)}
                    >
                      Quitar
                    </Button>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 mx-auto text-[var(--color-text-subtle)] mb-3" />
                    <div className="text-sm text-[var(--color-text)] font-medium">
                      Arrastre el archivo aquí o haga click para seleccionar
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)] mt-1">
                      PDF, JPG o PNG hasta 10 MB
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
                      className="hidden"
                      id="file-input"
                    />
                    <Label htmlFor="file-input">
                      <span className="inline-block mt-3 px-4 py-2 text-sm border border-[var(--color-border-strong)] rounded-md cursor-pointer hover:bg-[var(--color-neutral-light)] transition-colors">
                        Seleccionar archivo
                      </span>
                    </Label>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Datos del pago */}
          <Card>
            <CardHeader>
              <CardTitle>2. Datos del pago</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="numero">Número de comprobante</Label>
                <Input
                  id="numero"
                  placeholder="TR-2026-XXXXXX"
                  value={numeroComprobante}
                  onChange={(e) => setNumeroComprobante(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="fecha">Fecha de pago</Label>
                <Input
                  id="fecha"
                  type="date"
                  value={fechaPago}
                  onChange={(e) => setFechaPago(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="monto">Monto (ARS)</Label>
                <Input
                  id="monto"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="banco">Banco de origen</Label>
                <Select
                  id="banco"
                  value={banco}
                  onChange={(e) => setBanco(e.target.value as "nacion" | "supervielle")}
                >
                  <option value="nacion">Banco Nación</option>
                  <option value="supervielle">Banco Supervielle</option>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="obs">Observaciones (opcional)</Label>
                <Textarea
                  id="obs"
                  placeholder="Aclaraciones adicionales..."
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Imputación */}
          <Card>
            <CardHeader>
              <CardTitle>3. Facturas a cancelar</CardTitle>
              <CardDescription>
                Seleccione las facturas que se cancelan con este pago. Si el monto no coincide, el
                equipo de Tesorería lo revisará y le contactará.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <THead>
                  <TR>
                    <TH align="center" className="w-8">
                      <input
                        type="checkbox"
                        checked={
                          facturasSeleccionadas.size === facturasPendientes.length &&
                          facturasPendientes.length > 0
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFacturasSeleccionadas(
                              new Set(facturasPendientes.map((f) => f.id)),
                            );
                          } else {
                            setFacturasSeleccionadas(new Set());
                          }
                        }}
                      />
                    </TH>
                    <TH>Factura</TH>
                    <TH>Período</TH>
                    <TH>Vencimiento</TH>
                    <TH align="right">Saldo</TH>
                  </TR>
                </THead>
                <TBody>
                  {facturasPendientes.map((f) => (
                    <TR
                      key={f.id}
                      onClick={() => toggleFactura(f.id)}
                      className={facturasSeleccionadas.has(f.id) ? "bg-[var(--color-primary-light)]/40" : ""}
                    >
                      <TD align="center">
                        <input
                          type="checkbox"
                          checked={facturasSeleccionadas.has(f.id)}
                          onChange={() => toggleFactura(f.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </TD>
                      <TD className="font-mono text-xs text-[var(--color-primary)]">
                        {f.numero}
                      </TD>
                      <TD className="text-sm">{f.periodo}</TD>
                      <TD className="text-sm">{formatDate(f.fechaVencimiento)}</TD>
                      <TD align="right" className="font-medium text-sm">
                        {formatARS(f.saldoActual)}
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Resumen */}
        <div className="space-y-4">
          <Card className="sticky top-32">
            <CardHeader>
              <CardTitle>Resumen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                  Monto del pago
                </div>
                <div className="text-2xl font-semibold text-[var(--color-text)] mt-1">
                  {monto ? formatARS(montoNum) : "—"}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                  Facturas seleccionadas
                </div>
                <div className="text-sm mt-1">
                  {facturasSeleccionadas.size}{" "}
                  <span className="text-[var(--color-text-muted)]">de {facturasPendientes.length}</span>
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                  Total a imputar
                </div>
                <div className="text-sm font-medium mt-1">
                  {formatARS(totalSeleccionado)}
                </div>
              </div>
              {monto && totalSeleccionado > 0 && Math.abs(diferencia) > 1 && (
                <div className="flex items-start gap-2 p-3 rounded-md bg-[var(--color-warning-light)]">
                  <AlertCircle className="w-4 h-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <div className="font-medium text-[var(--color-warning)]">
                      Diferencia de {formatARS(Math.abs(diferencia))}
                    </div>
                    <div className="text-[var(--color-text-muted)] mt-0.5">
                      {diferencia > 0
                        ? "El pago supera el saldo de las facturas seleccionadas."
                        : "El pago es menor al total de las facturas seleccionadas."}
                    </div>
                  </div>
                </div>
              )}
              <Button
                onClick={handleSubmit}
                disabled={!valido}
                size="lg"
                className="w-full"
              >
                <Upload className="w-4 h-4" />
                Cargar comprobante
              </Button>
              <div className="text-xs text-[var(--color-text-muted)] text-center">
                Será procesado en las próximas 24-48 hs hábiles.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
