import type {
  MensajeIntegracion,
  Factura,
  RemitoHSI,
  Encuentro,
  ObraSocial,
  Efector,
  ComprobanteDePago,
  ExtractoBancario,
} from "./types";

const REFORSAL_CUIT = "30999130638"; // mock

// ============================================================================
// HSI — Remito recibido (.txt)
// ============================================================================

export function generarPayloadHSIRecepcion(
  remito: RemitoHSI,
  encuentros: Encuentro[],
  efector: Efector,
  os: ObraSocial,
): string {
  const lines: string[] = [];
  lines.push(
    `# Archivo de remito generado por HSI - Sistema Provincial de Salud`,
  );
  lines.push(`# Fecha de exportación: ${new Date(remito.fechaCreacion).toISOString()}`);
  lines.push(`# Versión formato: HSI-REM v3.2`);
  lines.push("");
  lines.push(
    `HDR|${remito.numero}|${remito.periodo}|${efector.cuc}|${efector.nombre}|${os.cuit}|${os.nombreCorto}|${remito.cantidadEncuentros}`,
  );
  for (const e of encuentros.slice(0, 30)) {
    const fecha = new Date(e.fecha).toISOString().slice(0, 10);
    lines.push(
      `ENC|${e.id}|${fecha}|${e.pacienteDni}|${e.pacienteNombre.toUpperCase()}|${e.codigoNomenclador}|${e.prestacion.toUpperCase()}|${e.monto.toFixed(2)}|${e.profesional}|${e.estado.toUpperCase()}`,
    );
  }
  if (encuentros.length > 30) {
    lines.push(`# ... ${encuentros.length - 30} encuentros adicionales omitidos en esta vista`);
  }
  lines.push(`FTR|${remito.cantidadEncuentros}|${remito.montoTotal.toFixed(2)}`);
  return lines.join("\n");
}

// ============================================================================
// HSI — Vinculación de factura al remito (envío)
// ============================================================================

export function generarPayloadHSIVinculacion(
  remito: RemitoHSI,
  facturaNumero: string,
  cae: string,
): string {
  return JSON.stringify(
    {
      operation: "remito.vincularFactura",
      remitoId: remito.id,
      remitoNumero: remito.numero,
      factura: {
        numero: facturaNumero,
        cae,
        fechaEmision: new Date().toISOString(),
        sistema: "REFORSAL",
      },
      estadoFinal: "FACTURADO",
    },
    null,
    2,
  );
}

// ============================================================================
// ARCA — Emisión de factura (SOAP / WSFE)
// ============================================================================

function genCae(): string {
  // 14-digit CAE pseudo-realistic
  const base = "74" + String(Math.floor(10000000000 + Math.random() * 89999999999)).slice(0, 12);
  return base;
}

export function generarRequestARCA(factura: Factura, osCuit: string): string {
  const fchEmision = new Date(factura.fechaEmision)
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");
  const cbteNumero = parseInt(factura.numero.split("-")[1], 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ar="http://ar.gov.afip.dif.FEV1/">
  <soap:Header>
    <ar:Auth>
      <ar:Token>PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz48..."</ar:Token>
      <ar:Sign>cWFEqLNGfGzu7iZyT1g6Kxq5kuKgQ8WqRtfMjK4xN8...</ar:Sign>
      <ar:Cuit>${REFORSAL_CUIT}</ar:Cuit>
    </ar:Auth>
  </soap:Header>
  <soap:Body>
    <ar:FECAESolicitar>
      <ar:FeCAEReq>
        <ar:FeCabReq>
          <ar:CantReg>1</ar:CantReg>
          <ar:PtoVta>1</ar:PtoVta>
          <ar:CbteTipo>6</ar:CbteTipo>
        </ar:FeCabReq>
        <ar:FeDetReq>
          <ar:FECAEDetRequest>
            <ar:Concepto>2</ar:Concepto>
            <ar:DocTipo>80</ar:DocTipo>
            <ar:DocNro>${osCuit.replace(/-/g, "")}</ar:DocNro>
            <ar:CbteDesde>${cbteNumero}</ar:CbteDesde>
            <ar:CbteHasta>${cbteNumero}</ar:CbteHasta>
            <ar:CbteFch>${fchEmision}</ar:CbteFch>
            <ar:ImpTotal>${factura.montoOriginal.toFixed(2)}</ar:ImpTotal>
            <ar:ImpTotConc>0.00</ar:ImpTotConc>
            <ar:ImpNeto>${factura.montoOriginal.toFixed(2)}</ar:ImpNeto>
            <ar:ImpOpEx>0.00</ar:ImpOpEx>
            <ar:ImpTrib>0.00</ar:ImpTrib>
            <ar:ImpIVA>0.00</ar:ImpIVA>
            <ar:FchServDesde>${fchEmision}</ar:FchServDesde>
            <ar:FchServHasta>${fchEmision}</ar:FchServHasta>
            <ar:FchVtoPago>${new Date(factura.fechaVencimiento).toISOString().slice(0, 10).replace(/-/g, "")}</ar:FchVtoPago>
            <ar:MonId>PES</ar:MonId>
            <ar:MonCotiz>1</ar:MonCotiz>
          </ar:FECAEDetRequest>
        </ar:FeDetReq>
      </ar:FeCAEReq>
    </ar:FECAESolicitar>
  </soap:Body>
</soap:Envelope>`;
}

export function generarResponseARCA(
  factura: Factura,
  osCuit: string,
  cae: string,
): string {
  const fechaProceso = new Date(factura.fechaEmision)
    .toISOString()
    .slice(0, 19)
    .replace(/[-T:]/g, "");
  const caeVto = new Date(factura.fechaEmision);
  caeVto.setDate(caeVto.getDate() + 10);
  const caeVtoStr = caeVto.toISOString().slice(0, 10).replace(/-/g, "");
  const cbteNumero = parseInt(factura.numero.split("-")[1], 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ar="http://ar.gov.afip.dif.FEV1/">
  <soap:Body>
    <ar:FECAESolicitarResponse>
      <ar:FECAESolicitarResult>
        <ar:FeCabResp>
          <ar:Cuit>${REFORSAL_CUIT}</ar:Cuit>
          <ar:PtoVta>1</ar:PtoVta>
          <ar:CbteTipo>6</ar:CbteTipo>
          <ar:FchProceso>${fechaProceso}</ar:FchProceso>
          <ar:CantReg>1</ar:CantReg>
          <ar:Resultado>A</ar:Resultado>
          <ar:Reproceso>N</ar:Reproceso>
        </ar:FeCabResp>
        <ar:FeDetResp>
          <ar:FECAEDetResponse>
            <ar:Concepto>2</ar:Concepto>
            <ar:DocTipo>80</ar:DocTipo>
            <ar:DocNro>${osCuit.replace(/-/g, "")}</ar:DocNro>
            <ar:CbteDesde>${cbteNumero}</ar:CbteDesde>
            <ar:CbteHasta>${cbteNumero}</ar:CbteHasta>
            <ar:CbteFch>${new Date(factura.fechaEmision).toISOString().slice(0, 10).replace(/-/g, "")}</ar:CbteFch>
            <ar:Resultado>A</ar:Resultado>
            <ar:CAE>${cae}</ar:CAE>
            <ar:CAEFchVto>${caeVtoStr}</ar:CAEFchVto>
          </ar:FECAEDetResponse>
        </ar:FeDetResp>
      </ar:FECAESolicitarResult>
    </ar:FECAESolicitarResponse>
  </soap:Body>
</soap:Envelope>`;
}

// ============================================================================
// Interbanking — Datanet
// ============================================================================

export function generarPayloadDatanet(
  cuitOrigen: string,
  destinatarios: { cuit: string; razonSocial: string; cbu: string; monto: number }[],
  fecha: string,
): string {
  const lines: string[] = [];
  const fechaFmt = new Date(fecha).toISOString().slice(0, 10).replace(/-/g, "");
  const total = destinatarios.reduce((s, d) => s + d.monto, 0);
  // Cabecera (mock simplificado del formato datanet)
  lines.push(
    `H|${cuitOrigen}|${fechaFmt}|0001|${destinatarios.length.toString().padStart(6, "0")}|${total.toFixed(2)}`,
  );
  for (const d of destinatarios) {
    lines.push(
      `D|${d.cuit.padEnd(11)}|${d.razonSocial.padEnd(40).slice(0, 40)}|${d.cbu.padEnd(22)}|${d.monto.toFixed(2).padStart(16, "0")}`,
    );
  }
  lines.push(`T|${destinatarios.length.toString().padStart(6, "0")}|${total.toFixed(2)}`);
  return lines.join("\n");
}

// ============================================================================
// Banco — Extracto importado
// ============================================================================

export function generarPayloadExtracto(extractos: ExtractoBancario[]): string {
  const lines: string[] = [];
  lines.push(`# Archivo de extracto bancario`);
  lines.push(`# Banco: ${extractos[0]?.banco === "nacion" ? "BANCO NACIÓN" : "BANCO SUPERVIELLE"}`);
  lines.push(`# Cuenta: 0010-NNNN-NNNN/N (mockeada)`);
  lines.push(`# Periodo: últimos 30 días`);
  lines.push("");
  lines.push(`Fecha,Comprobante,Concepto,Debito,Credito,CUIT Origen`);
  for (const e of extractos) {
    const fecha = new Date(e.fecha).toISOString().slice(0, 10);
    lines.push(
      `${fecha},${e.numeroComprobante},"${(e.concepto ?? "TRANSFERENCIA").replace(/,/g, " ")}",,${e.monto.toFixed(2)},${e.cuitOrigen ?? "-"}`,
    );
  }
  return lines.join("\n");
}

// ============================================================================
// SIDICO — Cobranza masiva
// ============================================================================

export function generarPayloadSIDICO(
  facturasImputadas: { numero: string; monto: number }[],
  comprobante: ComprobanteDePago,
): string {
  return JSON.stringify(
    {
      operation: "cobranzaMasiva.registrar",
      organismo: "REFORSAL",
      ejercicio: new Date().getFullYear(),
      fechaContable: new Date(comprobante.fechaPago).toISOString().slice(0, 10),
      cuentaBanco: comprobante.bancoOrigen === "nacion" ? "BNA-1234" : "SUP-5678",
      tipoMovimiento: "COBRO",
      total: comprobante.monto,
      facturas: facturasImputadas.map((f) => ({
        numero: f.numero,
        monto: f.monto,
        imputacionContable: "11020100",
      })),
    },
    null,
    2,
  );
}

// ============================================================================
// Generador agregado: para una factura, los mensajes ARCA + HSI relacionados
// ============================================================================

export function generarMensajesParaFactura(
  factura: Factura,
  remito: RemitoHSI | undefined,
  os: ObraSocial,
): MensajeIntegracion[] {
  const mensajes: MensajeIntegracion[] = [];
  // CAE determinista a partir del id de factura
  const cae = "74" + String(Math.abs(hashCode(factura.id)) % 999999999999).padStart(12, "0");
  const fechaEmision = factura.fechaEmision;

  // 1. Envío a ARCA (salida)
  mensajes.push({
    id: `msg-arca-out-${factura.id}`,
    fecha: fechaEmision,
    sistema: "arca",
    operacion: "Emisión de factura electrónica (FECAESolicitar)",
    direccion: "salida",
    resultado: "ok",
    formato: "xml",
    payload: generarRequestARCA(factura, os.cuit),
    entidadTipo: "factura",
    entidadId: factura.id,
    entidadLabel: `Factura ${factura.numero}`,
    duracionMs: 1234,
    usuario: "Sistema (operador: M. González)",
  });

  // 2. Respuesta ARCA (entrada)
  const fechaResp = new Date(new Date(fechaEmision).getTime() + 1200);
  mensajes.push({
    id: `msg-arca-in-${factura.id}`,
    fecha: fechaResp.toISOString(),
    sistema: "arca",
    operacion: "Respuesta ARCA con CAE (FECAESolicitarResponse)",
    direccion: "entrada",
    resultado: "ok",
    formato: "xml",
    payload: generarResponseARCA(factura, os.cuit, cae),
    entidadTipo: "factura",
    entidadId: factura.id,
    entidadLabel: `Factura ${factura.numero}`,
  });

  // 3. Si hay remito, vinculación HSI
  if (remito) {
    mensajes.push({
      id: `msg-hsi-vinc-${factura.id}`,
      fecha: new Date(new Date(fechaEmision).getTime() + 2400).toISOString(),
      sistema: "hsi",
      operacion: "Vinculación de factura al remito (REST sobre X-Road)",
      direccion: "salida",
      resultado: "ok",
      formato: "json",
      payload: generarPayloadHSIVinculacion(remito, factura.numero, cae),
      entidadTipo: "remito",
      entidadId: remito.id,
      entidadLabel: `Remito ${remito.numero}`,
      duracionMs: 287,
    });
  }

  return mensajes;
}

// ============================================================================
// Generador agregado: mensajes asociados a un remito (recepción HSI)
// ============================================================================

export function generarMensajesParaRemito(
  remito: RemitoHSI,
  encuentros: Encuentro[],
  efector: Efector,
  os: ObraSocial,
): MensajeIntegracion[] {
  const mensajes: MensajeIntegracion[] = [];

  // Recepción del remito desde HSI
  mensajes.push({
    id: `msg-hsi-recep-${remito.id}`,
    fecha: remito.fechaCreacion,
    sistema: "hsi",
    operacion: "Recepción de remito (txt vía X-Road)",
    direccion: "entrada",
    resultado: "ok",
    formato: "txt",
    payload: generarPayloadHSIRecepcion(remito, encuentros, efector, os),
    entidadTipo: "remito",
    entidadId: remito.id,
    entidadLabel: `Remito ${remito.numero}`,
    duracionMs: 412,
  });

  // Si está validado o facturado, mensaje de validación
  if (
    remito.estadoHSI === "validado" ||
    remito.estadoHSI === "facturado"
  ) {
    mensajes.push({
      id: `msg-hsi-valid-${remito.id}`,
      fecha: remito.fechaValidacion ?? remito.fechaCreacion,
      sistema: "hsi",
      operacion: "Notificación de validación por financiador",
      direccion: "entrada",
      resultado: "ok",
      formato: "json",
      payload: JSON.stringify(
        {
          operation: "remito.notificarValidacion",
          remitoId: remito.id,
          remitoNumero: remito.numero,
          obraSocial: os.nombreCorto,
          encuentrosValidados: encuentros.filter((e) => e.estado === "validado").length,
          encuentrosExcluidos: encuentros.filter(
            (e) => e.estado === "excluido" || e.estado === "rechazado",
          ).length,
          montoFinal: encuentros
            .filter((e) => e.estado === "validado")
            .reduce((s, e) => s + e.monto, 0),
        },
        null,
        2,
      ),
      entidadTipo: "remito",
      entidadId: remito.id,
      entidadLabel: `Remito ${remito.numero}`,
    });
  }

  return mensajes;
}

// ============================================================================
// Mensajes globales adicionales para enriquecer la bitácora
// ============================================================================

export function generarMensajesGlobales(
  facturas: Factura[],
  remitos: RemitoHSI[],
  extractos: ExtractoBancario[],
  comprobantes: ComprobanteDePago[],
): MensajeIntegracion[] {
  const mensajes: MensajeIntegracion[] = [];

  // Importación de extracto bancario (agrupado por banco y fecha)
  if (extractos.length > 0) {
    const porBanco = new Map<string, ExtractoBancario[]>();
    for (const e of extractos) {
      const k = `${e.banco}-${e.fecha.slice(0, 10)}`;
      const arr = porBanco.get(k) ?? [];
      arr.push(e);
      porBanco.set(k, arr);
    }
    for (const [k, exts] of porBanco) {
      const e0 = exts[0];
      mensajes.push({
        id: `msg-banco-${k}`,
        fecha: e0.fecha,
        sistema: e0.banco === "nacion" ? "banco_nacion" : "banco_supervielle",
        operacion: "Importación de extracto bancario diario",
        direccion: "entrada",
        resultado: "ok",
        formato: "csv",
        payload: generarPayloadExtracto(exts),
        entidadTipo: "extracto",
        entidadLabel: `${exts.length} movimientos del ${new Date(e0.fecha).toLocaleDateString("es-AR")}`,
        duracionMs: 856,
      });
    }
  }

  // SIDICO - registro de cobranzas masivas (uno por comprobante imputado)
  const compImputados = comprobantes.filter(
    (c) => c.estado === "imputado_total" || c.estado === "imputado_parcial",
  );
  for (const c of compImputados.slice(0, 3)) {
    const facturas_imp = c.facturasImputadas.map((fi) => {
      const f = facturas.find((x) => x.id === fi.facturaId);
      return { numero: f?.numero ?? fi.facturaId, monto: fi.monto };
    });
    mensajes.push({
      id: `msg-sidico-cobr-${c.id}`,
      fecha: c.fechaCarga,
      sistema: "sidico",
      operacion: "Registro de cobranza masiva",
      direccion: "salida",
      resultado: "ok",
      formato: "json",
      payload: generarPayloadSIDICO(facturas_imp, c),
      entidadTipo: "comprobante",
      entidadId: c.id,
      entidadLabel: `Comprobante ${c.numeroComprobante}`,
      duracionMs: 678,
    });
  }

  // Un mensaje con error mockeado para mostrar la bandeja de errores
  if (remitos.length > 0) {
    mensajes.push({
      id: "msg-error-hsi-001",
      fecha: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
      sistema: "hsi",
      operacion: "Recepción de remito (txt vía X-Road)",
      direccion: "entrada",
      resultado: "error",
      formato: "txt",
      payload: `# Archivo recibido con error de parseo
HDR|R-4528|Mayo 2026|5006|HOSPITAL DESCONOCIDO|invalid-cuit|??|0
ENC|enc-001|2026-05-15|INVALID-DNI|??|???|???|abc|??|??
FTR|0|0`,
      errorMensaje:
        "ParseError: línea 2 - CUIT con formato inválido ('invalid-cuit'). Esperado: 11 dígitos numéricos. Línea 3 - DNI con prefijo no reconocido ('INVALID-DNI'). Monto en formato no numérico ('abc').",
      entidadTipo: "remito",
      entidadLabel: "Archivo HSI rechazado",
    });

    mensajes.push({
      id: "msg-error-arca-001",
      fecha: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
      sistema: "arca",
      operacion: "Emisión de factura electrónica (FECAESolicitar)",
      direccion: "salida",
      resultado: "error",
      formato: "xml",
      payload: `<?xml version="1.0"?>
<soap:Envelope>
  <soap:Body>
    <ar:FECAESolicitarResponse>
      <ar:FECAESolicitarResult>
        <ar:FeCabResp>
          <ar:Resultado>R</ar:Resultado>
        </ar:FeCabResp>
        <ar:FeDetResp>
          <ar:FECAEDetResponse>
            <ar:Resultado>R</ar:Resultado>
            <ar:Observaciones>
              <ar:Obs>
                <ar:Code>10015</ar:Code>
                <ar:Msg>Fecha del comprobante invalida</ar:Msg>
              </ar:Obs>
            </ar:Observaciones>
          </ar:FECAEDetResponse>
        </ar:FeDetResp>
      </ar:FECAESolicitarResult>
    </ar:FECAESolicitarResponse>
  </soap:Body>
</soap:Envelope>`,
      errorMensaje:
        "ARCA rechazó la emisión - Código 10015: Fecha del comprobante inválida. La factura no fue generada.",
      entidadTipo: "factura",
      entidadLabel: "Emisión rechazada",
    });
  }

  return mensajes;
}

// Hash determinista para generar CAEs estables
function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i);
    h |= 0;
  }
  return h;
}
