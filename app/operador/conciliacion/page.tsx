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
  EstadoExtractoBadge,
  Button,
  Select,
} from "@/components/ui";
import {
  Banknote,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Download,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

export default function ConciliacionPage() {
  const { extractos, getObraSocial, imputarExtracto, obrasSociales } = useReforsal();
  const [filtroBanco, setFiltroBanco] = useState<"todos" | "nacion" | "supervielle">(
    "todos",
  );
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");

  const filtered = extractos.filter((e) => {
    if (filtroBanco !== "todos" && e.banco !== filtroBanco) return false;
    if (filtroEstado !== "todos" && e.estado !== filtroEstado) return false;
    return true;
  });

  const sinIdentificar = extractos.filter((e) => e.estado === "sin_identificar");
  const totalSinIdentificar = sinIdentificar.reduce((s, e) => s + e.monto, 0);
  const totalImputado = extractos
    .filter((e) => e.estado === "totalmente_imputado")
    .reduce((s, e) => s + e.monto, 0);
  const totalGeneral = extractos.reduce((s, e) => s + e.monto, 0);

  const handleImputar = (extractoId: string, osId: string) => {
    imputarExtracto(extractoId, osId);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Conciliación bancaria"
        description="Extractos importados del Banco Nación y Supervielle con matching automático contra facturas pendientes."
        actions={
          <>
            <Button variant="outline">
              <Download className="w-4 h-4" />
              Importar extracto
            </Button>
            <Button>
              <Sparkles className="w-4 h-4" />
              Auto-imputar sugeridos
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat
          label="Total movimientos"
          value={formatARS(totalGeneral)}
          hint={`${extractos.length} movimientos`}
          icon={<Banknote className="w-5 h-5" />}
          tone="primary"
        />
        <Stat
          label="Imputado"
          value={formatARS(totalImputado)}
          hint={`${extractos.filter((e) => e.estado === "totalmente_imputado").length} cancelados`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="success"
        />
        <Stat
          label="Sin identificar"
          value={formatARS(totalSinIdentificar)}
          hint={`${sinIdentificar.length} pendientes`}
          icon={<AlertCircle className="w-5 h-5" />}
          tone="warning"
        />
        <Stat
          label="Tasa de matching"
          value={`${Math.round(((extractos.length - sinIdentificar.length) / extractos.length) * 100)}%`}
          hint="Automático sobre extracto"
          icon={<TrendingUp className="w-5 h-5" />}
          tone="default"
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Movimientos bancarios</CardTitle>
              <CardDescription>
                Cada movimiento se cruza contra facturas pendientes por CUIT, monto y concepto.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Select
                value={filtroBanco}
                onChange={(e) => setFiltroBanco(e.target.value as typeof filtroBanco)}
                className="w-40"
              >
                <option value="todos">Todos los bancos</option>
                <option value="nacion">Banco Nación</option>
                <option value="supervielle">Banco Supervielle</option>
              </Select>
              <Select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-44"
              >
                <option value="todos">Todos los estados</option>
                <option value="sin_identificar">Sin identificar</option>
                <option value="identificado">Identificado</option>
                <option value="parcialmente_imputado">Parcial</option>
                <option value="totalmente_imputado">Imputado</option>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                <TH>Comprobante</TH>
                <TH>Banco</TH>
                <TH>Fecha</TH>
                <TH align="right">Monto</TH>
                <TH>CUIT origen</TH>
                <TH>Concepto</TH>
                <TH>Matching propuesto</TH>
                <TH>Estado</TH>
                <TH align="right">Acción</TH>
              </TR>
            </THead>
            <TBody>
              {filtered.map((e) => {
                const osSugerida = e.obraSocialIdSugerida
                  ? getObraSocial(e.obraSocialIdSugerida)
                  : null;
                return (
                  <TR key={e.id}>
                    <TD className="font-mono text-xs">{e.numeroComprobante}</TD>
                    <TD>
                      <Badge tone={e.banco === "nacion" ? "primary" : "purple"}>
                        {e.banco === "nacion" ? "Nación" : "Supervielle"}
                      </Badge>
                    </TD>
                    <TD className="text-sm">{formatDate(e.fecha)}</TD>
                    <TD align="right" className="font-medium text-sm">
                      {formatARS(e.monto)}
                    </TD>
                    <TD className="text-xs font-mono text-[var(--color-text-muted)]">
                      {e.cuitOrigen ?? "—"}
                    </TD>
                    <TD className="text-xs text-[var(--color-text-muted)] max-w-[200px] truncate">
                      {e.concepto ?? "Sin concepto"}
                    </TD>
                    <TD>
                      {osSugerida ? (
                        <div>
                          <div className="text-sm font-medium">
                            {osSugerida.nombreCorto}
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
                            <ConfidenceBar value={e.confianzaMatching ?? 0} />
                            <span>{e.confianzaMatching}%</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-[var(--color-text-subtle)]">
                          Sin sugerencia
                        </span>
                      )}
                    </TD>
                    <TD>
                      <EstadoExtractoBadge estado={e.estado} />
                    </TD>
                    <TD align="right">
                      {e.estado === "sin_identificar" && (
                        <ImputarButton
                          extractoId={e.id}
                          obrasSociales={obrasSociales}
                          sugerencia={e.obraSocialIdSugerida}
                          onImputar={handleImputar}
                        />
                      )}
                      {(e.estado === "identificado" ||
                        e.estado === "parcialmente_imputado" ||
                        e.estado === "totalmente_imputado") &&
                        e.comprobanteId && (
                          <span className="text-xs text-[var(--color-text-muted)] font-mono">
                            → {e.comprobanteId}
                          </span>
                        )}
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  const tone =
    value >= 80
      ? "bg-[var(--color-success)]"
      : value >= 50
        ? "bg-[var(--color-warning)]"
        : "bg-[var(--color-danger)]";
  return (
    <div className="w-12 h-1 bg-[var(--color-neutral-light)] rounded-full overflow-hidden">
      <div className={`h-full ${tone}`} style={{ width: `${value}%` }} />
    </div>
  );
}

function ImputarButton({
  extractoId,
  obrasSociales,
  sugerencia,
  onImputar,
}: {
  extractoId: string;
  obrasSociales: ReturnType<typeof useReforsal>["obrasSociales"];
  sugerencia?: string;
  onImputar: (extractoId: string, osId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [seleccion, setSeleccion] = useState(sugerencia ?? obrasSociales[0]?.id);

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Imputar
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={seleccion}
        onChange={(e) => setSeleccion(e.target.value)}
        className="w-40 h-8 text-xs"
      >
        {obrasSociales.map((os) => (
          <option key={os.id} value={os.id}>
            {os.nombreCorto}
          </option>
        ))}
      </Select>
      <Button
        size="sm"
        onClick={() => {
          onImputar(extractoId, seleccion);
          setOpen(false);
        }}
      >
        OK
      </Button>
    </div>
  );
}
