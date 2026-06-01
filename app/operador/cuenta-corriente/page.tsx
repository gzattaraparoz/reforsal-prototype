"use client";

import { useReforsal } from "@/lib/context";
import { formatARS } from "@/lib/utils";
import {
  PageHeader,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Badge,
  Input,
} from "@/components/ui";
import Link from "next/link";
import { useState, useMemo } from "react";
import { Search, Building2, ChevronRight } from "lucide-react";

export default function CuentaCorrientePage() {
  const { obrasSociales, getAllSaldos } = useReforsal();
  const [search, setSearch] = useState("");

  const saldos = getAllSaldos();
  const totalGeneral = saldos.reduce((s, x) => s + x.saldoTotal, 0);

  const lista = useMemo(() => {
    return obrasSociales
      .map((os) => {
        const saldo = saldos.find((s) => s.obraSocialId === os.id);
        return { os, saldo };
      })
      .filter(({ os }) =>
        os.nombre.toLowerCase().includes(search.toLowerCase()) ||
        os.nombreCorto.toLowerCase().includes(search.toLowerCase()),
      )
      .sort((a, b) => (b.saldo?.saldoTotal ?? 0) - (a.saldo?.saldoTotal ?? 0));
  }, [obrasSociales, saldos, search]);

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Cuenta Corriente"
        description="Estado financiero consolidado por financiador. Reemplaza el Excel Comprobantes."
      />

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Financiadores</CardTitle>
              <CardDescription>
                {obrasSociales.length} obras sociales activas · Saldo total{" "}
                <span className="font-semibold text-[var(--color-text)]">
                  {formatARS(totalGeneral)}
                </span>
              </CardDescription>
            </div>
            <div className="relative w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
              <Input
                placeholder="Buscar financiador..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                <TH>Financiador</TH>
                <TH align="right">Saldo total</TH>
                <TH align="right">Vencido</TH>
                <TH align="right">En mora</TH>
                <TH align="right">En gestión</TH>
                <TH align="center">Facturas</TH>
                <TH>Convenio</TH>
                <TH></TH>
              </TR>
            </THead>
            <TBody>
              {lista.map(({ os, saldo }) => {
                if (!saldo) return null;
                const totalFacturas =
                  saldo.facturasEmitidas + saldo.facturasVencidas + saldo.facturasEnGestion;
                return (
                  <TR
                    key={os.id}
                    onClick={() => {
                      window.location.href = `/operador/cuenta-corriente/${os.id}`;
                    }}
                  >
                    <TD>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded bg-[var(--color-info-light)] text-[var(--color-info)] flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-[var(--color-text)]">
                            {os.nombreCorto}
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)]">
                            {os.cuit} · {os.plazoPagoDias} días
                          </div>
                        </div>
                      </div>
                    </TD>
                    <TD align="right" className="font-medium">
                      {formatARS(saldo.saldoTotal)}
                    </TD>
                    <TD align="right">
                      {saldo.saldoVencido > 0 ? (
                        <span className="text-[var(--color-warning)] font-medium">
                          {formatARS(saldo.saldoVencido)}
                        </span>
                      ) : (
                        <span className="text-[var(--color-text-subtle)]">—</span>
                      )}
                    </TD>
                    <TD align="right">
                      {saldo.saldoEnMora > 0 ? (
                        <span className="text-[var(--color-danger)] font-medium">
                          {formatARS(saldo.saldoEnMora)}
                        </span>
                      ) : (
                        <span className="text-[var(--color-text-subtle)]">—</span>
                      )}
                    </TD>
                    <TD align="right">
                      {saldo.saldoEnGestion > 0 ? (
                        <span className="text-[var(--color-purple)] font-medium">
                          {formatARS(saldo.saldoEnGestion)}
                        </span>
                      ) : (
                        <span className="text-[var(--color-text-subtle)]">—</span>
                      )}
                    </TD>
                    <TD align="center">
                      <div className="text-sm">{totalFacturas}</div>
                      <div className="text-xs text-[var(--color-text-muted)]">
                        {saldo.facturasVencidas} venc
                      </div>
                    </TD>
                    <TD>
                      <ConvenioCell osId={os.id} />
                    </TD>
                    <TD>
                      <Link
                        href={`/operador/cuenta-corriente/${os.id}`}
                        className="text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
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

function ConvenioCell({ osId }: { osId: string }) {
  const { convenios } = useReforsal();
  const conv = convenios.find(
    (c) => c.obraSocialId === osId && c.estado === "vigente",
  );
  if (!conv) {
    return <span className="text-xs text-[var(--color-text-subtle)]">—</span>;
  }
  return (
    <Badge tone="success">
      {conv.porcentajeDescuento}% desc · {conv.plazoPagoDias}d
    </Badge>
  );
}
