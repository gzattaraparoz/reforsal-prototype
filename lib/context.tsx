"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import {
  obrasSociales,
  efectores,
  facturas as seedFacturas,
  comprobantesDePago as seedComprobantes,
  convenios as seedConvenios,
  planesDePago as seedPlanes,
  notificaciones as seedNotifs,
  extractos as seedExtractos,
  remitosHSI as seedRemitos,
} from "./seed";
import type {
  ObraSocial,
  Efector,
  Factura,
  ComprobanteDePago,
  ConvenioDescuento,
  PlanDePago,
  Notificacion,
  ExtractoBancario,
  RemitoHSI,
  Encuentro,
  MensajeIntegracion,
  SaldoFinanciador,
  EstadoFactura,
} from "./types";
import { generarEncuentros } from "./encuentros";
import {
  generarMensajesParaFactura,
  generarMensajesParaRemito,
  generarMensajesGlobales,
} from "./integraciones";

interface ReforsalContextValue {
  // Catálogos
  obrasSociales: ObraSocial[];
  efectores: Efector[];

  // Datos transaccionales
  facturas: Factura[];
  comprobantes: ComprobanteDePago[];
  convenios: ConvenioDescuento[];
  planesDePago: PlanDePago[];
  notificaciones: Notificacion[];
  extractos: ExtractoBancario[];
  remitos: RemitoHSI[];

  // Rol activo
  rolActivo: "operador" | "obra_social" | null;
  obraSocialActivaId: string | null;
  setRol: (rol: "operador" | "obra_social" | null, osId?: string) => void;
  logout: () => void;

  // Acciones (mock)
  cargarComprobante: (
    comp: Omit<ComprobanteDePago, "id" | "fechaCarga" | "estado">,
  ) => void;
  marcarNotificacionLeida: (id: string) => void;
  imputarExtracto: (extractoId: string, obraSocialId: string) => void;
  emitirFacturaDesdeRemito: (remitoId: string) => void;
  solicitarPlanPago: (params: {
    obraSocialId: string;
    facturasIds: string[];
    cantidadCuotas: number;
  }) => void;

  // Helpers derivados
  getObraSocial: (id: string) => ObraSocial | undefined;
  getEfector: (id: string) => Efector | undefined;
  getFactura: (id: string) => Factura | undefined;
  getFacturasObraSocial: (osId: string) => Factura[];
  getSaldoFinanciador: (osId: string) => SaldoFinanciador;
  getAllSaldos: () => SaldoFinanciador[];
  getNotificacionesObraSocial: (osId: string) => Notificacion[];
  getRemito: (id: string) => RemitoHSI | undefined;
  getEncuentrosForRemito: (remitoId: string) => Encuentro[];
  getMensajesIntegracion: () => MensajeIntegracion[];
  getMensajesParaFactura: (facturaId: string) => MensajeIntegracion[];
  getMensajesParaRemito: (remitoId: string) => MensajeIntegracion[];
}

const ReforsalContext = createContext<ReforsalContextValue | null>(null);

export function ReforsalProvider({ children }: { children: ReactNode }) {
  const [facturas, setFacturas] = useState<Factura[]>(seedFacturas);
  const [comprobantes, setComprobantes] = useState<ComprobanteDePago[]>(seedComprobantes);
  const [convenios] = useState<ConvenioDescuento[]>(seedConvenios);
  const [planesDePago, setPlanesDePago] = useState<PlanDePago[]>(seedPlanes);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>(seedNotifs);
  const [extractos, setExtractos] = useState<ExtractoBancario[]>(seedExtractos);
  const [remitos, setRemitos] = useState<RemitoHSI[]>(seedRemitos);
  const [rolActivo, setRolActivo] = useState<"operador" | "obra_social" | null>(null);
  const [obraSocialActivaId, setObraSocialActivaId] = useState<string | null>(null);

  const setRol = useCallback((rol: "operador" | "obra_social" | null, osId?: string) => {
    setRolActivo(rol);
    setObraSocialActivaId(osId ?? null);
  }, []);

  const logout = useCallback(() => {
    setRolActivo(null);
    setObraSocialActivaId(null);
  }, []);

  const getObraSocial = useCallback(
    (id: string) => obrasSociales.find((o) => o.id === id),
    [],
  );
  const getEfector = useCallback(
    (id: string) => efectores.find((e) => e.id === id),
    [],
  );
  const getFactura = useCallback(
    (id: string) => facturas.find((f) => f.id === id),
    [facturas],
  );

  const getFacturasObraSocial = useCallback(
    (osId: string) => facturas.filter((f) => f.obraSocialId === osId),
    [facturas],
  );

  const getSaldoFinanciador = useCallback(
    (osId: string): SaldoFinanciador => {
      const fs = facturas.filter((f) => f.obraSocialId === osId);
      const enGestion: EstadoFactura[] = [
        "en_acuerdo",
        "en_boleta_deuda",
        "en_proceso_judicial",
        "en_embargo",
        "en_concurso_preventivo",
      ];
      const ahora = new Date().getTime();
      let saldoTotal = 0;
      let saldoVencido = 0;
      let saldoEnMora = 0;
      let saldoEnGestion = 0;
      let facturasEmitidas = 0;
      let facturasVencidas = 0;
      let facturasEnGestion = 0;

      for (const f of fs) {
        if (f.saldoActual <= 0) continue;
        saldoTotal += f.saldoActual;
        if (f.estado === "emitida") {
          facturasEmitidas++;
        } else if (f.estado === "vencida" || f.estado === "parcialmente_pagada") {
          facturasVencidas++;
          saldoVencido += f.saldoActual;
          const diasVenc = (ahora - new Date(f.fechaVencimiento).getTime()) /
            (1000 * 60 * 60 * 24);
          if (diasVenc > 60) {
            saldoEnMora += f.saldoActual;
          }
        } else if (enGestion.includes(f.estado)) {
          facturasEnGestion++;
          saldoEnGestion += f.saldoActual;
        }
      }

      return {
        obraSocialId: osId,
        saldoTotal,
        saldoVencido,
        saldoEnMora,
        saldoEnGestion,
        facturasEmitidas,
        facturasVencidas,
        facturasEnGestion,
      };
    },
    [facturas],
  );

  const getAllSaldos = useCallback(
    () => obrasSociales.map((os) => getSaldoFinanciador(os.id)),
    [getSaldoFinanciador],
  );

  const getRemito = useCallback(
    (id: string) => remitos.find((r) => r.id === id),
    [remitos],
  );

  const getEncuentrosForRemito = useCallback(
    (remitoId: string) => {
      const remito = remitos.find((r) => r.id === remitoId);
      if (!remito) return [];
      return generarEncuentros(remito);
    },
    [remitos],
  );

  const getMensajesParaFactura = useCallback(
    (facturaId: string) => {
      const f = facturas.find((x) => x.id === facturaId);
      if (!f) return [];
      const os = obrasSociales.find((o) => o.id === f.obraSocialId);
      if (!os) return [];
      // Match remito por número (en seed lo guardamos en remitoNumero)
      const remito = remitos.find((r) => r.numero === f.remitoNumero);
      return generarMensajesParaFactura(f, remito, os);
    },
    [facturas, remitos],
  );

  const getMensajesParaRemito = useCallback(
    (remitoId: string) => {
      const remito = remitos.find((r) => r.id === remitoId);
      if (!remito) return [];
      const enc = generarEncuentros(remito);
      const ef = efectores.find((e) => e.id === remito.efectorId);
      const os = obrasSociales.find((o) => o.id === remito.obraSocialId);
      if (!ef || !os) return [];
      return generarMensajesParaRemito(remito, enc, ef, os);
    },
    [remitos],
  );

  const getMensajesIntegracion = useCallback(() => {
    const all: MensajeIntegracion[] = [];
    // Solo mensajes para facturas que ya fueron emitidas
    for (const f of facturas) {
      const os = obrasSociales.find((o) => o.id === f.obraSocialId);
      const remito = remitos.find((r) => r.numero === f.remitoNumero);
      if (os) all.push(...generarMensajesParaFactura(f, remito, os));
    }
    // Mensajes para remitos
    for (const r of remitos) {
      const enc = generarEncuentros(r);
      const ef = efectores.find((e) => e.id === r.efectorId);
      const os = obrasSociales.find((o) => o.id === r.obraSocialId);
      if (ef && os) all.push(...generarMensajesParaRemito(r, enc, ef, os));
    }
    // Mensajes globales (bancos, SIDICO, errores)
    all.push(...generarMensajesGlobales(facturas, remitos, extractos, comprobantes));
    // Ordenar por fecha desc
    return all.sort(
      (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
    );
  }, [facturas, remitos, extractos, comprobantes]);

  const getNotificacionesObraSocial = useCallback(
    (osId: string) =>
      notificaciones
        .filter((n) => n.obraSocialId === osId)
        .sort(
          (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
        ),
    [notificaciones],
  );

  const cargarComprobante = useCallback(
    (comp: Omit<ComprobanteDePago, "id" | "fechaCarga" | "estado">) => {
      const newComp: ComprobanteDePago = {
        ...comp,
        id: `cp-${Date.now()}`,
        fechaCarga: new Date().toISOString(),
        estado: "pendiente",
      };
      setComprobantes((prev) => [newComp, ...prev]);
    },
    [],
  );

  const marcarNotificacionLeida = useCallback((id: string) => {
    setNotificaciones((prev) =>
      prev.map((n) => (n.id === id ? { ...n, leida: true } : n)),
    );
  }, []);

  const imputarExtracto = useCallback(
    (extractoId: string, obraSocialId: string) => {
      setExtractos((prev) =>
        prev.map((e) =>
          e.id === extractoId
            ? {
                ...e,
                estado: "identificado",
                obraSocialIdSugerida: obraSocialId,
                confianzaMatching: 100,
              }
            : e,
        ),
      );
    },
    [],
  );

  const emitirFacturaDesdeRemito = useCallback(
    (remitoId: string) => {
      const remito = remitos.find((r) => r.id === remitoId);
      if (!remito || remito.estadoHSI !== "validado") return;

      // Create new factura
      const newFacturaId = `f-emit-${Date.now()}`;
      const fechaEmision = new Date();
      const os = obrasSociales.find((o) => o.id === remito.obraSocialId);
      const fechaVenc = new Date(fechaEmision);
      fechaVenc.setDate(fechaVenc.getDate() + (os?.plazoPagoDias ?? 30));

      const newFactura: Factura = {
        id: newFacturaId,
        numero: `0001-${String(13000 + facturas.length).padStart(8, "0")}`,
        fechaEmision: fechaEmision.toISOString(),
        fechaVencimiento: fechaVenc.toISOString(),
        obraSocialId: remito.obraSocialId,
        efectorId: remito.efectorId,
        remitoNumero: remito.numero,
        periodo: remito.periodo,
        montoOriginal: remito.montoTotal,
        saldoActual: remito.montoTotal,
        estado: "emitida",
        notasCredito: [],
        notasDebito: [],
        historialEstados: [
          {
            fecha: fechaEmision.toISOString(),
            estadoAnterior: null,
            estadoNuevo: "emitida",
            usuario: "Operador REFORSAL",
            comentario: `Factura emitida desde remito ${remito.numero}`,
          },
        ],
        pagosImputados: [],
      };

      setFacturas((prev) => [newFactura, ...prev]);
      setRemitos((prev) =>
        prev.map((r) =>
          r.id === remitoId
            ? { ...r, estadoHSI: "facturado", facturaId: newFacturaId }
            : r,
        ),
      );
    },
    [remitos, facturas.length],
  );

  const solicitarPlanPago = useCallback(
    (params: {
      obraSocialId: string;
      facturasIds: string[];
      cantidadCuotas: number;
    }) => {
      const totalCapital = params.facturasIds
        .map((id) => facturas.find((f) => f.id === id)?.saldoActual ?? 0)
        .reduce((a, b) => a + b, 0);
      const totalIntereses = Math.floor(totalCapital * 0.04 * (params.cantidadCuotas / 12));

      const newPlan: PlanDePago = {
        id: `plan-${Date.now()}`,
        obraSocialId: params.obraSocialId,
        fechaSolicitud: new Date().toISOString(),
        cantidadCuotas: params.cantidadCuotas,
        cuotas: [],
        totalCapital,
        totalIntereses,
        estado: "solicitado",
        facturasIncluidas: params.facturasIds,
      };

      setPlanesDePago((prev) => [newPlan, ...prev]);
    },
    [facturas],
  );

  return (
    <ReforsalContext.Provider
      value={{
        obrasSociales,
        efectores,
        facturas,
        comprobantes,
        convenios,
        planesDePago,
        notificaciones,
        extractos,
        remitos,
        rolActivo,
        obraSocialActivaId,
        setRol,
        logout,
        cargarComprobante,
        marcarNotificacionLeida,
        imputarExtracto,
        emitirFacturaDesdeRemito,
        solicitarPlanPago,
        getObraSocial,
        getEfector,
        getFactura,
        getFacturasObraSocial,
        getSaldoFinanciador,
        getAllSaldos,
        getNotificacionesObraSocial,
        getRemito,
        getEncuentrosForRemito,
        getMensajesIntegracion,
        getMensajesParaFactura,
        getMensajesParaRemito,
      }}
    >
      {children}
    </ReforsalContext.Provider>
  );
}

export function useReforsal() {
  const ctx = useContext(ReforsalContext);
  if (!ctx) throw new Error("useReforsal must be used inside ReforsalProvider");
  return ctx;
}
