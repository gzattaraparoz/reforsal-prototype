"use client";

import { useState } from "react";
import { useReforsal } from "@/lib/context";
import { formatARS, formatDate, daysFromNow } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Stat,
  Button,
  Badge,
  EstadoConvenioBadge,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
} from "@/components/ui";
import { Tag, CheckCircle2, Calendar, TrendingDown, ArrowRight } from "lucide-react";

export default function ConveniosPage() {
  const { convenios, obraSocialActivaId } = useReforsal();
  const osId = obraSocialActivaId ?? "os-osep";
  const misConv = convenios.filter((c) => c.obraSocialId === osId);
  const vigente = misConv.find((c) => c.estado === "vigente");
  const historico = misConv.filter((c) => c.estado !== "vigente");

  const [adhiriendo, setAdhiriendo] = useState(false);
  const [adherido, setAdherido] = useState(false);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Convenios</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Convenios de descuento por pago anticipado entre su obra social y REFORSAL.
        </p>
      </div>

      {vigente ? (
        <Card className="mb-6 border-[var(--color-success)]/30 bg-[var(--color-success-light)]/30">
          <CardContent>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-[var(--color-success-light)] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-[var(--color-success)]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-lg font-semibold text-[var(--color-text)]">
                    Convenio vigente
                  </h2>
                  <EstadoConvenioBadge estado={vigente.estado} />
                </div>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Pago a {vigente.plazoPagoDias} días con {vigente.porcentajeDescuento}% de
                  descuento sobre el monto de cada factura abonada en término.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                      Descuento
                    </div>
                    <div className="text-lg font-semibold text-[var(--color-success)]">
                      {vigente.porcentajeDescuento}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                      Plazo
                    </div>
                    <div className="text-lg font-semibold">{vigente.plazoPagoDias} días</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                      Vence
                    </div>
                    <div className="text-lg font-semibold">
                      {formatDate(vigente.fechaFin)}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)]">
                      en {daysFromNow(vigente.fechaFin)} días
                    </div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                      Ahorro acumulado
                    </div>
                    <div className="text-lg font-semibold text-[var(--color-success)]">
                      {formatARS(vigente.totalDescontado)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6">
          <CardContent>
            {!adherido ? (
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-[var(--color-primary-light)] flex items-center justify-center shrink-0">
                  <Tag className="w-6 h-6 text-[var(--color-primary)]" />
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-[var(--color-text)] mb-1">
                    Convenio de descuento disponible
                  </h2>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Acceda a un descuento del{" "}
                    <span className="font-semibold text-[var(--color-success)]">10%</span> sobre el
                    monto de cada factura pagada en{" "}
                    <span className="font-semibold">45 días corridos</span> desde la emisión.
                    Vigencia anual renovable.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 mb-4">
                    <BeneficioItem
                      icon={<TrendingDown />}
                      title="10% de descuento"
                      desc="Sobre el monto neto de cada factura"
                    />
                    <BeneficioItem
                      icon={<Calendar />}
                      title="45 días de plazo"
                      desc="En lugar de los 30 habituales"
                    />
                    <BeneficioItem
                      icon={<CheckCircle2 />}
                      title="Vigencia anual"
                      desc="Renovable automáticamente"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    {!adhiriendo ? (
                      <Button onClick={() => setAdhiriendo(true)}>
                        Iniciar adhesión <ArrowRight className="w-4 h-4" />
                      </Button>
                    ) : (
                      <>
                        <div className="flex-1 text-sm text-[var(--color-text-muted)]">
                          La adhesión requiere la firma del convenio por la autoridad de la obra
                          social y la Dirección del REFORSAL.
                        </div>
                        <Button variant="outline" onClick={() => setAdhiriendo(false)}>
                          Cancelar
                        </Button>
                        <Button onClick={() => setAdherido(true)}>Confirmar solicitud</Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 py-2">
                <CheckCircle2 className="w-6 h-6 text-[var(--color-success)] shrink-0" />
                <div>
                  <div className="text-base font-semibold text-[var(--color-text)]">
                    Solicitud de adhesión enviada
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">
                    REFORSAL recibió su solicitud. En las próximas 48 hs hábiles se enviará el
                    convenio para su firma electrónica.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {historico.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Histórico de convenios</CardTitle>
            <CardDescription>
              Convenios anteriores con su impacto en la operación.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <THead>
                <TR>
                  <TH>Período</TH>
                  <TH>Descuento</TH>
                  <TH>Plazo</TH>
                  <TH align="center">Facturas</TH>
                  <TH align="right">Total descontado</TH>
                  <TH>Estado</TH>
                </TR>
              </THead>
              <TBody>
                {historico.map((c) => (
                  <TR key={c.id}>
                    <TD className="text-sm">
                      {formatDate(c.fechaInicio)} — {formatDate(c.fechaFin)}
                    </TD>
                    <TD className="text-sm font-medium">{c.porcentajeDescuento}%</TD>
                    <TD className="text-sm">{c.plazoPagoDias} días</TD>
                    <TD align="center" className="text-sm">
                      {c.facturasBeneficiadas}
                    </TD>
                    <TD align="right" className="font-medium text-sm text-[var(--color-success)]">
                      {formatARS(c.totalDescontado)}
                    </TD>
                    <TD>
                      <EstadoConvenioBadge estado={c.estado} />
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

function BeneficioItem({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-2 p-3 rounded-md border border-[var(--color-border)] bg-white">
      <div className="text-[var(--color-primary)] shrink-0 [&>svg]:w-4 [&>svg]:h-4 mt-0.5">
        {icon}
      </div>
      <div>
        <div className="text-sm font-medium text-[var(--color-text)]">{title}</div>
        <div className="text-xs text-[var(--color-text-muted)]">{desc}</div>
      </div>
    </div>
  );
}
