// Domain model for REFORSAL prototype.
// All dates are ISO strings for serializability in mock data.

export type EstadoFactura =
  | "emitida"
  | "vencida"
  | "pagada"
  | "parcialmente_pagada"
  | "en_acuerdo"
  | "en_boleta_deuda"
  | "en_proceso_judicial"
  | "en_embargo"
  | "en_concurso_preventivo";

export type EstadoComprobante =
  | "pendiente"
  | "imputado_total"
  | "imputado_parcial"
  | "rechazado";

export type EstadoExtracto =
  | "sin_identificar"
  | "identificado"
  | "parcialmente_imputado"
  | "totalmente_imputado";

export type EstadoConvenio = "vigente" | "vencido" | "cancelado";

export type EstadoPlanPago =
  | "solicitado"
  | "aprobado"
  | "rechazado"
  | "en_curso"
  | "completado"
  | "incumplido";

export type EstadoCuota = "pendiente" | "pagada" | "vencida";

export type TipoNotificacion =
  | "factura_emitida"
  | "vencimiento_proximo"
  | "comprobante_imputado"
  | "plan_aprobado"
  | "convenio_disponible"
  | "boleta_deuda"
  | "factura_vencida";

export type TipoComprobante = "factura" | "nota_credito" | "nota_debito";

export type Banco = "nacion" | "supervielle";

export interface ObraSocial {
  id: string;
  nombre: string;
  nombreCorto: string;
  cuit: string;
  plazoPagoDias: 30 | 45 | 60;
  contactoEmail: string;
  contactoTelefono: string;
  domicilio: string;
}

export interface Efector {
  id: string;
  nombre: string;
  cuc: string;
  rnas: string;
  tipo: "hospital" | "centro_salud";
  departamento: string;
}

export interface NotaCredito {
  id: string;
  numero: string;
  fecha: string;
  monto: number;
  motivo: string;
  facturaId: string;
}

export interface NotaDebito {
  id: string;
  numero: string;
  fecha: string;
  monto: number;
  motivo: string;
  facturaId: string;
  tipo: "intereses_moratorios" | "intereses_financiacion" | "ajuste";
}

export interface HistorialEstado {
  fecha: string;
  estadoAnterior: EstadoFactura | null;
  estadoNuevo: EstadoFactura;
  usuario: string;
  comentario?: string;
}

export interface PagoImputado {
  comprobanteId: string;
  fecha: string;
  monto: number;
}

export interface Factura {
  id: string;
  numero: string; // "0001-00012345"
  fechaEmision: string;
  fechaVencimiento: string;
  obraSocialId: string;
  efectorId: string;
  remitoNumero: string;
  periodo: string; // "Marzo 2026"
  montoOriginal: number;
  saldoActual: number;
  estado: EstadoFactura;
  notasCredito: NotaCredito[];
  notasDebito: NotaDebito[];
  historialEstados: HistorialEstado[];
  pagosImputados: PagoImputado[];
}

export interface ComprobanteDePago {
  id: string;
  fechaCarga: string;
  fechaPago: string;
  numeroComprobante: string;
  monto: number;
  bancoOrigen: Banco;
  obraSocialId: string;
  estado: EstadoComprobante;
  facturasImputadas: { facturaId: string; monto: number }[];
  observaciones?: string;
}

export interface ConvenioDescuento {
  id: string;
  obraSocialId: string;
  porcentajeDescuento: number;
  plazoPagoDias: number;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoConvenio;
  facturasBeneficiadas: number;
  totalDescontado: number;
}

export interface Cuota {
  numero: number;
  fechaVencimiento: string;
  montoCapital: number;
  montoIntereses: number;
  estado: EstadoCuota;
  fechaPago?: string;
}

export interface PlanDePago {
  id: string;
  obraSocialId: string;
  fechaSolicitud: string;
  fechaAprobacion?: string;
  cantidadCuotas: number;
  cuotas: Cuota[];
  totalCapital: number;
  totalIntereses: number;
  estado: EstadoPlanPago;
  facturasIncluidas: string[];
}

export interface Notificacion {
  id: string;
  fecha: string;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  leida: boolean;
  obraSocialId: string;
  relacionadoConId?: string;
  relacionadoConTipo?: "factura" | "comprobante" | "plan" | "convenio";
}

export interface ExtractoBancario {
  id: string;
  banco: Banco;
  fecha: string;
  numeroComprobante: string;
  monto: number;
  cuitOrigen?: string;
  concepto?: string;
  estado: EstadoExtracto;
  obraSocialIdSugerida?: string;
  confianzaMatching?: number; // 0-100
  comprobanteId?: string; // si ya fue imputado
}

export type EstadoEncuentro =
  | "cargado"
  | "auditado"
  | "validado"
  | "ajustado"
  | "rechazado"
  | "excluido";

export interface Encuentro {
  id: string;
  remitoId: string;
  fecha: string;
  pacienteDni: string;
  pacienteNombre: string;
  prestacion: string;
  codigoNomenclador: string;
  profesional: string;
  monto: number;
  estado: EstadoEncuentro;
  observacionAuditoria?: string;
}

export interface RemitoHSI {
  id: string;
  numero: string;
  efectorId: string;
  obraSocialId: string;
  periodo: string;
  cantidadEncuentros: number;
  montoTotal: number;
  estadoHSI: "creado" | "auditado" | "validado" | "facturado";
  fechaCreacion: string;
  fechaValidacion?: string;
  facturaId?: string;
}

// ============================================================================
// BITÁCORA DE INTEGRACIONES
// ============================================================================

export type SistemaExterno =
  | "hsi"
  | "sidico"
  | "arca"
  | "interbanking"
  | "gde"
  | "banco_nacion"
  | "banco_supervielle";

export type DireccionIntegracion = "entrada" | "salida";

export type ResultadoIntegracion = "ok" | "error" | "pendiente";

export type FormatoPayload = "xml" | "json" | "txt" | "csv" | "binary";

export type EntidadRelacionada =
  | "factura"
  | "remito"
  | "comprobante"
  | "transferencia"
  | "extracto"
  | "boleta_deuda"
  | "expediente";

export interface MensajeIntegracion {
  id: string;
  fecha: string; // ISO timestamp
  sistema: SistemaExterno;
  operacion: string; // human-friendly: "Emisión de factura", "Recepción de extracto", etc.
  direccion: DireccionIntegracion;
  resultado: ResultadoIntegracion;
  formato: FormatoPayload;
  payload: string;
  errorMensaje?: string;
  entidadTipo?: EntidadRelacionada;
  entidadId?: string;
  entidadLabel?: string; // texto descriptivo: "Factura 0001-00012345"
  duracionMs?: number;
  usuario?: string;
}

// Aggregates / computed helpers
export interface SaldoFinanciador {
  obraSocialId: string;
  saldoTotal: number;
  saldoVencido: number;
  saldoEnMora: number;
  saldoEnGestion: number;
  facturasEmitidas: number;
  facturasVencidas: number;
  facturasEnGestion: number;
}
