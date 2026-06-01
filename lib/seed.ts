import type {
  ObraSocial,
  Efector,
  Factura,
  NotaCredito,
  NotaDebito,
  ComprobanteDePago,
  ConvenioDescuento,
  PlanDePago,
  Notificacion,
  ExtractoBancario,
  RemitoHSI,
  HistorialEstado,
  Cuota,
  EstadoFactura,
} from "./types";

// ============================================================================
// OBRAS SOCIALES (Financiadores)
// ============================================================================

export const obrasSociales: ObraSocial[] = [
  {
    id: "os-osep",
    nombre: "Obra Social de Empleados Públicos de Mendoza",
    nombreCorto: "OSEP",
    cuit: "30-99908727-3",
    plazoPagoDias: 30,
    contactoEmail: "facturacion@osep.mendoza.gov.ar",
    contactoTelefono: "+54 261 449-9700",
    domicilio: "España 1425, Mendoza Capital",
  },
  {
    id: "os-damsu",
    nombre: "Dirección de Acción Médico Social Universitaria",
    nombreCorto: "DAMSU",
    cuit: "30-71044523-8",
    plazoPagoDias: 30,
    contactoEmail: "convenios@damsu.uncu.edu.ar",
    contactoTelefono: "+54 261 423-3001",
    domicilio: "Centro Universitario, Mendoza",
  },
  {
    id: "os-osde",
    nombre: "OSDE Binario",
    nombreCorto: "OSDE",
    cuit: "30-65859791-0",
    plazoPagoDias: 45,
    contactoEmail: "prestadores.cuyo@osde.com.ar",
    contactoTelefono: "+54 11 4810-6000",
    domicilio: "L. N. Alem 1067, CABA",
  },
  {
    id: "os-swissmedical",
    nombre: "Swiss Medical S.A.",
    nombreCorto: "Swiss Medical",
    cuit: "30-66271898-0",
    plazoPagoDias: 60,
    contactoEmail: "prestadores@swissmedical.com.ar",
    contactoTelefono: "+54 11 5239-7800",
    domicilio: "Av. del Libertador 5990, CABA",
  },
  {
    id: "os-osprera",
    nombre: "Obra Social del Personal Rural y Estibadores",
    nombreCorto: "OSPRERA",
    cuit: "30-65385251-4",
    plazoPagoDias: 60,
    contactoEmail: "prestaciones@osprera.org.ar",
    contactoTelefono: "+54 11 4124-1900",
    domicilio: "Hipólito Yrigoyen 1124, CABA",
  },
];

// ============================================================================
// EFECTORES (Hospitales y centros de salud)
// ============================================================================

export const efectores: Efector[] = [
  {
    id: "ef-central",
    nombre: "Hospital Central",
    cuc: "5001",
    rnas: "8765-1",
    tipo: "hospital",
    departamento: "Capital",
  },
  {
    id: "ef-lagomaggiore",
    nombre: "Hospital Lagomaggiore",
    cuc: "5002",
    rnas: "8765-2",
    tipo: "hospital",
    departamento: "Capital",
  },
  {
    id: "ef-notti",
    nombre: "Hospital Notti",
    cuc: "5003",
    rnas: "8765-3",
    tipo: "hospital",
    departamento: "Guaymallén",
  },
  {
    id: "ef-perrupato",
    nombre: "Hospital Perrupato",
    cuc: "5004",
    rnas: "8765-4",
    tipo: "hospital",
    departamento: "San Martín",
  },
  {
    id: "ef-schestakow",
    nombre: "Hospital Schestakow",
    cuc: "5005",
    rnas: "8765-5",
    tipo: "hospital",
    departamento: "San Rafael",
  },
  {
    id: "ef-cs-godoycruz",
    nombre: "Centro de Salud N°5 Godoy Cruz",
    cuc: "5101",
    rnas: "8766-1",
    tipo: "centro_salud",
    departamento: "Godoy Cruz",
  },
  {
    id: "ef-cs-lujan",
    nombre: "Centro de Salud N°12 Luján",
    cuc: "5102",
    rnas: "8766-2",
    tipo: "centro_salud",
    departamento: "Luján de Cuyo",
  },
];

// ============================================================================
// FACTURAS — generación realista con distribución de estados
// ============================================================================

function isoDate(d: Date): string {
  return d.toISOString();
}

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function daysFromToday(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Deterministic seeded random for stable mock data across reloads
let rngState = 12345;
function seededRandom(): number {
  rngState = (rngState * 1664525 + 1013904223) % 4294967296;
  return rngState / 4294967296;
}
function seededInt(min: number, max: number): number {
  return Math.floor(seededRandom() * (max - min + 1) + min);
}
function seededPick<T>(arr: T[]): T {
  return arr[Math.floor(seededRandom() * arr.length)];
}

// Generate facturas
function generateFacturas(): {
  facturas: Factura[];
  notasCredito: NotaCredito[];
  notasDebito: NotaDebito[];
} {
  const facturas: Factura[] = [];
  const allNC: NotaCredito[] = [];
  const allND: NotaDebito[] = [];
  let facturaCounter = 12200;
  let ncCounter = 500;
  let ndCounter = 700;

  const estadoDistribucion: { estado: EstadoFactura; count: number }[] = [
    { estado: "emitida", count: 18 },
    { estado: "pagada", count: 14 },
    { estado: "vencida", count: 8 },
    { estado: "parcialmente_pagada", count: 4 },
    { estado: "en_acuerdo", count: 3 },
    { estado: "en_boleta_deuda", count: 2 },
    { estado: "en_proceso_judicial", count: 1 },
  ];

  for (const { estado, count } of estadoDistribucion) {
    for (let i = 0; i < count; i++) {
      facturaCounter++;
      const obraSocial = seededPick(obrasSociales);
      const efector = seededPick(efectores);

      // Fechas según estado
      let fechaEmision: Date;
      let fechaVencimiento: Date;

      if (estado === "emitida") {
        fechaEmision = daysAgo(seededInt(1, 25));
        fechaVencimiento = new Date(fechaEmision);
        fechaVencimiento.setDate(
          fechaVencimiento.getDate() + obraSocial.plazoPagoDias,
        );
      } else if (estado === "pagada") {
        fechaEmision = daysAgo(seededInt(35, 180));
        fechaVencimiento = new Date(fechaEmision);
        fechaVencimiento.setDate(
          fechaVencimiento.getDate() + obraSocial.plazoPagoDias,
        );
      } else if (estado === "vencida") {
        fechaEmision = daysAgo(seededInt(70, 200));
        fechaVencimiento = new Date(fechaEmision);
        fechaVencimiento.setDate(
          fechaVencimiento.getDate() + obraSocial.plazoPagoDias,
        );
      } else {
        // estados más avanzados de cobranza
        fechaEmision = daysAgo(seededInt(120, 400));
        fechaVencimiento = new Date(fechaEmision);
        fechaVencimiento.setDate(
          fechaVencimiento.getDate() + obraSocial.plazoPagoDias,
        );
      }

      const montoOriginal = seededInt(800000, 18000000);
      let saldoActual = montoOriginal;

      const notasCredito: NotaCredito[] = [];
      const notasDebito: NotaDebito[] = [];
      const historial: HistorialEstado[] = [];
      const pagosImputados = [];

      // Historial inicial
      historial.push({
        fecha: fechaEmision.toISOString(),
        estadoAnterior: null,
        estadoNuevo: "emitida",
        usuario: "Sistema",
        comentario: "Factura emitida automáticamente desde HSI",
      });

      // Si está pagada
      if (estado === "pagada") {
        const fechaPago = new Date(fechaEmision);
        fechaPago.setDate(
          fechaPago.getDate() +
            seededInt(15, obraSocial.plazoPagoDias),
        );
        pagosImputados.push({
          comprobanteId: `cp-imputado-${facturaCounter}`,
          fecha: fechaPago.toISOString(),
          monto: montoOriginal,
        });
        saldoActual = 0;
        historial.push({
          fecha: fechaPago.toISOString(),
          estadoAnterior: "emitida",
          estadoNuevo: "pagada",
          usuario: "M. González (Tesorería)",
          comentario: `Imputación total - Transferencia ${seededInt(100000, 999999)}`,
        });
      }

      // Si está parcialmente pagada
      if (estado === "parcialmente_pagada") {
        const fechaPago = new Date(fechaEmision);
        fechaPago.setDate(
          fechaPago.getDate() + seededInt(20, 50),
        );
        const montoParcial = Math.floor(montoOriginal * (0.4 + seededRandom() * 0.4));
        pagosImputados.push({
          comprobanteId: `cp-parcial-${facturaCounter}`,
          fecha: fechaPago.toISOString(),
          monto: montoParcial,
        });
        saldoActual = montoOriginal - montoParcial;
        historial.push({
          fecha: fechaPago.toISOString(),
          estadoAnterior: "emitida",
          estadoNuevo: "parcialmente_pagada",
          usuario: "M. González (Tesorería)",
          comentario: `Imputación parcial - Faltan $${(saldoActual / 1000000).toFixed(2)}M`,
        });
      }

      // Notas de crédito (algunos casos)
      if (seededRandom() < 0.15) {
        ncCounter++;
        const fechaNC = new Date(fechaEmision);
        fechaNC.setDate(fechaNC.getDate() + seededInt(10, 30));
        const montoNC = Math.floor(montoOriginal * (0.05 + seededRandom() * 0.1));
        const nc: NotaCredito = {
          id: `nc-${ncCounter}`,
          numero: `0001-${String(ncCounter).padStart(8, "0")}`,
          fecha: fechaNC.toISOString(),
          monto: montoNC,
          motivo: seededPick([
            "Ajuste por auditoría de remito",
            "Encuentro objetado por financiador",
            "Diferencia en valorización",
            "Convenio de descuento 10%",
          ]),
          facturaId: `f-${facturaCounter}`,
        };
        notasCredito.push(nc);
        allNC.push(nc);
        saldoActual -= montoNC;
      }

      // Notas de débito (cuando está vencida o más)
      if (
        ["vencida", "en_acuerdo", "en_boleta_deuda", "en_proceso_judicial"].includes(
          estado,
        )
      ) {
        ndCounter++;
        const fechaND = new Date(fechaVencimiento);
        fechaND.setDate(fechaND.getDate() + seededInt(30, 60));
        const diasMora = Math.floor(
          (new Date().getTime() - fechaVencimiento.getTime()) /
            (1000 * 60 * 60 * 24),
        );
        const tasaAnual = 0.6;
        const montoND = Math.floor(
          montoOriginal * (tasaAnual / 365) * Math.max(diasMora, 30),
        );
        const nd: NotaDebito = {
          id: `nd-${ndCounter}`,
          numero: `0001-${String(ndCounter).padStart(8, "0")}`,
          fecha: fechaND.toISOString(),
          monto: montoND,
          motivo: `Intereses moratorios - ${diasMora} días de atraso`,
          facturaId: `f-${facturaCounter}`,
          tipo: "intereses_moratorios",
        };
        notasDebito.push(nd);
        allND.push(nd);
        saldoActual += montoND;
      }

      // Historial de estados avanzados
      if (estado === "vencida") {
        historial.push({
          fecha: new Date(
            fechaVencimiento.getTime() + 1000 * 60 * 60 * 24,
          ).toISOString(),
          estadoAnterior: "emitida",
          estadoNuevo: "vencida",
          usuario: "Sistema",
          comentario: "Vencimiento automático - sin pagos imputados",
        });
      }

      if (estado === "en_acuerdo") {
        historial.push({
          fecha: new Date(
            fechaVencimiento.getTime() + 1000 * 60 * 60 * 24,
          ).toISOString(),
          estadoAnterior: "emitida",
          estadoNuevo: "vencida",
          usuario: "Sistema",
        });
        historial.push({
          fecha: daysAgo(seededInt(15, 60)).toISOString(),
          estadoAnterior: "vencida",
          estadoNuevo: "en_acuerdo",
          usuario: "J. Pérez (Gestión de Cobros)",
          comentario: "Acuerdo administrativo firmado por el financiador",
        });
      }

      if (estado === "en_boleta_deuda") {
        historial.push({
          fecha: new Date(
            fechaVencimiento.getTime() + 1000 * 60 * 60 * 24,
          ).toISOString(),
          estadoAnterior: "emitida",
          estadoNuevo: "vencida",
          usuario: "Sistema",
        });
        historial.push({
          fecha: daysAgo(seededInt(30, 90)).toISOString(),
          estadoAnterior: "vencida",
          estadoNuevo: "en_boleta_deuda",
          usuario: "Dra. C. Rodríguez (Asesoría Letrada)",
          comentario: `Boleta de Deuda N° BD-2026-${seededInt(100, 200)} emitida`,
        });
      }

      if (estado === "en_proceso_judicial") {
        historial.push({
          fecha: new Date(
            fechaVencimiento.getTime() + 1000 * 60 * 60 * 24,
          ).toISOString(),
          estadoAnterior: "emitida",
          estadoNuevo: "vencida",
          usuario: "Sistema",
        });
        historial.push({
          fecha: daysAgo(seededInt(120, 250)).toISOString(),
          estadoAnterior: "vencida",
          estadoNuevo: "en_boleta_deuda",
          usuario: "Dra. C. Rodríguez (Asesoría Letrada)",
        });
        historial.push({
          fecha: daysAgo(seededInt(30, 100)).toISOString(),
          estadoAnterior: "en_boleta_deuda",
          estadoNuevo: "en_proceso_judicial",
          usuario: "Dr. M. Fernández (Recaudador)",
          comentario: "Inicio de demanda ejecutiva ante el juzgado",
        });
      }

      const periodos = [
        "Enero 2026",
        "Febrero 2026",
        "Marzo 2026",
        "Abril 2026",
        "Mayo 2026",
        "Septiembre 2025",
        "Octubre 2025",
        "Noviembre 2025",
        "Diciembre 2025",
      ];

      facturas.push({
        id: `f-${facturaCounter}`,
        numero: `0001-${String(facturaCounter).padStart(8, "0")}`,
        fechaEmision: fechaEmision.toISOString(),
        fechaVencimiento: fechaVencimiento.toISOString(),
        obraSocialId: obraSocial.id,
        efectorId: efector.id,
        remitoNumero: `R-${seededInt(3000, 4500)}`,
        periodo: seededPick(periodos),
        montoOriginal,
        saldoActual: Math.max(saldoActual, 0),
        estado,
        notasCredito,
        notasDebito,
        historialEstados: historial,
        pagosImputados,
      });
    }
  }

  return { facturas, notasCredito: allNC, notasDebito: allND };
}

const { facturas, notasCredito, notasDebito } = generateFacturas();
export { facturas, notasCredito, notasDebito };

// ============================================================================
// COMPROBANTES DE PAGO
// ============================================================================

export const comprobantesDePago: ComprobanteDePago[] = [
  {
    id: "cp-001",
    fechaCarga: daysAgo(2).toISOString(),
    fechaPago: daysAgo(3).toISOString(),
    numeroComprobante: "TR-2026-456789",
    monto: 4500000,
    bancoOrigen: "nacion",
    obraSocialId: "os-osep",
    estado: "pendiente",
    facturasImputadas: [],
    observaciones: "Pendiente de imputación",
  },
  {
    id: "cp-002",
    fechaCarga: daysAgo(5).toISOString(),
    fechaPago: daysAgo(5).toISOString(),
    numeroComprobante: "TR-2026-456234",
    monto: 8200000,
    bancoOrigen: "nacion",
    obraSocialId: "os-osde",
    estado: "imputado_total",
    facturasImputadas: [
      { facturaId: "f-12201", monto: 4100000 },
      { facturaId: "f-12203", monto: 4100000 },
    ],
  },
  {
    id: "cp-003",
    fechaCarga: daysAgo(8).toISOString(),
    fechaPago: daysAgo(9).toISOString(),
    numeroComprobante: "TR-2026-455891",
    monto: 3200000,
    bancoOrigen: "supervielle",
    obraSocialId: "os-damsu",
    estado: "imputado_parcial",
    facturasImputadas: [{ facturaId: "f-12205", monto: 3200000 }],
    observaciones: "Pago parcial - factura por $4.5M",
  },
  {
    id: "cp-004",
    fechaCarga: daysAgo(12).toISOString(),
    fechaPago: daysAgo(13).toISOString(),
    numeroComprobante: "TR-2026-455123",
    monto: 12500000,
    bancoOrigen: "nacion",
    obraSocialId: "os-swissmedical",
    estado: "imputado_total",
    facturasImputadas: [
      { facturaId: "f-12210", monto: 6000000 },
      { facturaId: "f-12212", monto: 6500000 },
    ],
  },
  {
    id: "cp-005",
    fechaCarga: daysAgo(1).toISOString(),
    fechaPago: daysAgo(1).toISOString(),
    numeroComprobante: "TR-2026-457001",
    monto: 1850000,
    bancoOrigen: "nacion",
    obraSocialId: "os-osprera",
    estado: "pendiente",
    facturasImputadas: [],
  },
  {
    id: "cp-006",
    fechaCarga: daysAgo(20).toISOString(),
    fechaPago: daysAgo(22).toISOString(),
    numeroComprobante: "TR-2026-453892",
    monto: 6700000,
    bancoOrigen: "supervielle",
    obraSocialId: "os-osep",
    estado: "rechazado",
    facturasImputadas: [],
    observaciones: "Diferencia de $300.000 con factura informada. Solicitar aclaración.",
  },
];

// ============================================================================
// CONVENIOS DE DESCUENTO
// ============================================================================

export const convenios: ConvenioDescuento[] = [
  {
    id: "conv-001",
    obraSocialId: "os-osde",
    porcentajeDescuento: 10,
    plazoPagoDias: 45,
    fechaInicio: daysAgo(180).toISOString(),
    fechaFin: daysFromToday(185).toISOString(),
    estado: "vigente",
    facturasBeneficiadas: 23,
    totalDescontado: 4500000,
  },
  {
    id: "conv-002",
    obraSocialId: "os-swissmedical",
    porcentajeDescuento: 10,
    plazoPagoDias: 45,
    fechaInicio: daysAgo(90).toISOString(),
    fechaFin: daysFromToday(275).toISOString(),
    estado: "vigente",
    facturasBeneficiadas: 12,
    totalDescontado: 2800000,
  },
  {
    id: "conv-003",
    obraSocialId: "os-osep",
    porcentajeDescuento: 10,
    plazoPagoDias: 45,
    fechaInicio: daysAgo(450).toISOString(),
    fechaFin: daysAgo(85).toISOString(),
    estado: "vencido",
    facturasBeneficiadas: 67,
    totalDescontado: 18900000,
  },
];

// ============================================================================
// PLANES DE PAGO
// ============================================================================

function generateCuotas(
  cantidad: number,
  totalCapital: number,
  totalIntereses: number,
  fechaInicio: Date,
  pagadas: number,
): Cuota[] {
  const montoCuotaCapital = Math.floor(totalCapital / cantidad);
  const montoCuotaIntereses = Math.floor(totalIntereses / cantidad);
  const cuotas: Cuota[] = [];
  for (let i = 1; i <= cantidad; i++) {
    const venc = new Date(fechaInicio);
    venc.setMonth(venc.getMonth() + i);
    cuotas.push({
      numero: i,
      fechaVencimiento: venc.toISOString(),
      montoCapital: montoCuotaCapital,
      montoIntereses: montoCuotaIntereses,
      estado: i <= pagadas ? "pagada" : venc < new Date() ? "vencida" : "pendiente",
      fechaPago: i <= pagadas ? daysAgo(i * 5).toISOString() : undefined,
    });
  }
  return cuotas;
}

export const planesDePago: PlanDePago[] = [
  {
    id: "plan-001",
    obraSocialId: "os-osprera",
    fechaSolicitud: daysAgo(95).toISOString(),
    fechaAprobacion: daysAgo(90).toISOString(),
    cantidadCuotas: 6,
    cuotas: generateCuotas(6, 18000000, 1080000, daysAgo(90), 3),
    totalCapital: 18000000,
    totalIntereses: 1080000,
    estado: "en_curso",
    facturasIncluidas: ["f-12215", "f-12216", "f-12217"],
  },
  {
    id: "plan-002",
    obraSocialId: "os-osep",
    fechaSolicitud: daysAgo(180).toISOString(),
    fechaAprobacion: daysAgo(175).toISOString(),
    cantidadCuotas: 12,
    cuotas: generateCuotas(12, 45000000, 5400000, daysAgo(175), 12),
    totalCapital: 45000000,
    totalIntereses: 5400000,
    estado: "completado",
    facturasIncluidas: ["f-12180", "f-12181", "f-12182", "f-12183"],
  },
  {
    id: "plan-003",
    obraSocialId: "os-swissmedical",
    fechaSolicitud: daysAgo(8).toISOString(),
    cantidadCuotas: 4,
    cuotas: [],
    totalCapital: 12500000,
    totalIntereses: 500000,
    estado: "solicitado",
    facturasIncluidas: ["f-12230"],
  },
];

// ============================================================================
// NOTIFICACIONES (por obra social)
// ============================================================================

export const notificaciones: Notificacion[] = [
  {
    id: "n-001",
    fecha: daysAgo(0).toISOString(),
    tipo: "factura_emitida",
    titulo: "Nueva factura emitida",
    mensaje: "Factura 0001-00012245 por $3.450.000 con vencimiento el 25/06/2026.",
    leida: false,
    obraSocialId: "os-osep",
    relacionadoConTipo: "factura",
    relacionadoConId: "f-12245",
  },
  {
    id: "n-002",
    fecha: daysAgo(1).toISOString(),
    tipo: "vencimiento_proximo",
    titulo: "3 facturas vencen en los próximos 7 días",
    mensaje: "Saldo total a vencer: $8.900.000. Revise el listado de facturas.",
    leida: false,
    obraSocialId: "os-osep",
  },
  {
    id: "n-003",
    fecha: daysAgo(3).toISOString(),
    tipo: "comprobante_imputado",
    titulo: "Comprobante TR-2026-456789 en proceso",
    mensaje: "Su comprobante de pago por $4.500.000 está pendiente de imputación.",
    leida: true,
    obraSocialId: "os-osep",
    relacionadoConTipo: "comprobante",
    relacionadoConId: "cp-001",
  },
  {
    id: "n-004",
    fecha: daysAgo(5).toISOString(),
    tipo: "factura_vencida",
    titulo: "2 facturas vencidas requieren atención",
    mensaje: "Facturas vencidas con saldo de $5.200.000. Considere acuerdo de pago.",
    leida: false,
    obraSocialId: "os-osep",
  },
  {
    id: "n-005",
    fecha: daysAgo(7).toISOString(),
    tipo: "convenio_disponible",
    titulo: "Convenio de descuento 10% disponible",
    mensaje: "Adhiera al convenio para acceder al descuento por pago a 45 días.",
    leida: true,
    obraSocialId: "os-osep",
  },
  {
    id: "n-006",
    fecha: daysAgo(2).toISOString(),
    tipo: "factura_emitida",
    titulo: "Nueva factura emitida",
    mensaje: "Factura 0001-00012246 por $7.200.000 con vencimiento el 15/07/2026.",
    leida: false,
    obraSocialId: "os-osde",
  },
  {
    id: "n-007",
    fecha: daysAgo(4).toISOString(),
    tipo: "comprobante_imputado",
    titulo: "Pago imputado totalmente",
    mensaje: "Su pago de $8.200.000 fue imputado a 2 facturas.",
    leida: true,
    obraSocialId: "os-osde",
    relacionadoConTipo: "comprobante",
    relacionadoConId: "cp-002",
  },
  {
    id: "n-008",
    fecha: daysAgo(6).toISOString(),
    tipo: "plan_aprobado",
    titulo: "Plan de pago aprobado",
    mensaje: "Su plan de 4 cuotas por $12.500.000 fue aprobado. Primera cuota: 30/06.",
    leida: false,
    obraSocialId: "os-swissmedical",
    relacionadoConTipo: "plan",
    relacionadoConId: "plan-003",
  },
  {
    id: "n-009",
    fecha: daysAgo(10).toISOString(),
    tipo: "boleta_deuda",
    titulo: "Boleta de deuda emitida",
    mensaje:
      "Boleta de Deuda BD-2026-127 emitida por $4.800.000. Recaudador asignado.",
    leida: true,
    obraSocialId: "os-osprera",
  },
];

// ============================================================================
// EXTRACTOS BANCARIOS (para conciliación)
// ============================================================================

export const extractos: ExtractoBancario[] = [
  {
    id: "ext-001",
    banco: "nacion",
    fecha: daysAgo(0).toISOString(),
    numeroComprobante: "TR-2026-457321",
    monto: 6800000,
    cuitOrigen: "30-65859791-0",
    concepto: "OSDE - Pago facturas marzo 2026",
    estado: "sin_identificar",
    obraSocialIdSugerida: "os-osde",
    confianzaMatching: 92,
  },
  {
    id: "ext-002",
    banco: "nacion",
    fecha: daysAgo(1).toISOString(),
    numeroComprobante: "TR-2026-457210",
    monto: 4500000,
    cuitOrigen: "30-99908727-3",
    concepto: "OSEP Mendoza - Transf prestadores",
    estado: "identificado",
    obraSocialIdSugerida: "os-osep",
    confianzaMatching: 100,
    comprobanteId: "cp-001",
  },
  {
    id: "ext-003",
    banco: "supervielle",
    fecha: daysAgo(2).toISOString(),
    numeroComprobante: "TR-2026-457198",
    monto: 2100000,
    concepto: "PAGO PROVEEDOR REF 88923",
    estado: "sin_identificar",
    confianzaMatching: 15,
  },
  {
    id: "ext-004",
    banco: "nacion",
    fecha: daysAgo(3).toISOString(),
    numeroComprobante: "TR-2026-457089",
    monto: 8200000,
    cuitOrigen: "30-65859791-0",
    concepto: "OSDE pago facturas",
    estado: "totalmente_imputado",
    obraSocialIdSugerida: "os-osde",
    confianzaMatching: 100,
    comprobanteId: "cp-002",
  },
  {
    id: "ext-005",
    banco: "nacion",
    fecha: daysAgo(4).toISOString(),
    numeroComprobante: "TR-2026-456999",
    monto: 12500000,
    cuitOrigen: "30-66271898-0",
    concepto: "Swiss Medical SA",
    estado: "totalmente_imputado",
    obraSocialIdSugerida: "os-swissmedical",
    confianzaMatching: 100,
    comprobanteId: "cp-004",
  },
  {
    id: "ext-006",
    banco: "supervielle",
    fecha: daysAgo(5).toISOString(),
    numeroComprobante: "TR-2026-456780",
    monto: 3200000,
    cuitOrigen: "30-71044523-8",
    concepto: "DAMSU - Pago",
    estado: "parcialmente_imputado",
    obraSocialIdSugerida: "os-damsu",
    confianzaMatching: 100,
    comprobanteId: "cp-003",
  },
  {
    id: "ext-007",
    banco: "nacion",
    fecha: daysAgo(0).toISOString(),
    numeroComprobante: "TR-2026-457400",
    monto: 950000,
    concepto: "TR DESDE BCO COMAFI",
    estado: "sin_identificar",
    confianzaMatching: 5,
  },
];

// ============================================================================
// REMITOS HSI (pendientes de facturación)
// ============================================================================

export const remitosHSI: RemitoHSI[] = [
  {
    id: "r-001",
    numero: "R-4523",
    efectorId: "ef-central",
    obraSocialId: "os-osep",
    periodo: "Mayo 2026",
    cantidadEncuentros: 142,
    montoTotal: 5400000,
    estadoHSI: "validado",
    fechaCreacion: daysAgo(35).toISOString(),
    fechaValidacion: daysAgo(2).toISOString(),
  },
  {
    id: "r-002",
    numero: "R-4524",
    efectorId: "ef-lagomaggiore",
    obraSocialId: "os-osde",
    periodo: "Mayo 2026",
    cantidadEncuentros: 87,
    montoTotal: 8900000,
    estadoHSI: "validado",
    fechaCreacion: daysAgo(33).toISOString(),
    fechaValidacion: daysAgo(1).toISOString(),
  },
  {
    id: "r-003",
    numero: "R-4525",
    efectorId: "ef-notti",
    obraSocialId: "os-swissmedical",
    periodo: "Mayo 2026",
    cantidadEncuentros: 56,
    montoTotal: 4200000,
    estadoHSI: "validado",
    fechaCreacion: daysAgo(34).toISOString(),
    fechaValidacion: daysAgo(0).toISOString(),
  },
  {
    id: "r-004",
    numero: "R-4526",
    efectorId: "ef-central",
    obraSocialId: "os-damsu",
    periodo: "Mayo 2026",
    cantidadEncuentros: 39,
    montoTotal: 1800000,
    estadoHSI: "auditado",
    fechaCreacion: daysAgo(20).toISOString(),
  },
  {
    id: "r-005",
    numero: "R-4527",
    efectorId: "ef-schestakow",
    obraSocialId: "os-osep",
    periodo: "Mayo 2026",
    cantidadEncuentros: 178,
    montoTotal: 6200000,
    estadoHSI: "creado",
    fechaCreacion: daysAgo(8).toISOString(),
  },
];
