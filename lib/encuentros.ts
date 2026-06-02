import type { Encuentro, RemitoHSI, EstadoEncuentro } from "./types";

// Deterministic PRNG seeded by a string so each remito always renders the same encuentros.
function seededRng(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i);
    h |= 0;
  }
  return function () {
    h = Math.imul(h ^ (h >>> 15), 0x9e3779b1);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    h ^= h >>> 16;
    return ((h >>> 0) % 100000) / 100000;
  };
}

const nombres = [
  "María Elena",
  "Juan Pablo",
  "Carlos Alberto",
  "Ana Lucía",
  "Roberto",
  "Patricia",
  "Diego",
  "Silvia",
  "Mariano",
  "Verónica",
  "Federico",
  "Laura",
  "Pablo",
  "Cecilia",
  "Andrés",
  "Mónica",
  "Hernán",
  "Gabriela",
  "Lautaro",
  "Florencia",
  "Hugo",
  "Adriana",
  "Sebastián",
  "Romina",
];

const apellidos = [
  "González",
  "Rodríguez",
  "Fernández",
  "López",
  "Martínez",
  "Pérez",
  "García",
  "Sánchez",
  "Romero",
  "Sosa",
  "Álvarez",
  "Torres",
  "Ruiz",
  "Ramírez",
  "Flores",
  "Acosta",
  "Benítez",
  "Medina",
  "Suárez",
  "Herrera",
  "Aguirre",
  "Cabrera",
  "Molina",
  "Castro",
  "Ortiz",
];

const profesionales = [
  "Dr. Echegaray, R.",
  "Dra. Bianchi, M.",
  "Dr. Vázquez, J.",
  "Dra. Pizarro, L.",
  "Dr. Cardozo, F.",
  "Dra. Roldán, C.",
  "Dr. Iglesias, A.",
  "Dra. Quintana, P.",
  "Dr. Sotelo, H.",
  "Dra. Maldonado, S.",
];

const prestaciones: { codigo: string; descripcion: string; valor: number }[] = [
  { codigo: "420101", descripcion: "Consulta clínica médica", valor: 8500 },
  { codigo: "420201", descripcion: "Consulta especialista", valor: 12000 },
  { codigo: "330101", descripcion: "Internación día - sala común", valor: 95000 },
  { codigo: "330102", descripcion: "Internación día - UTI", valor: 285000 },
  { codigo: "660101", descripcion: "Radiografía simple", valor: 18000 },
  { codigo: "660203", descripcion: "Ecografía abdominal", valor: 45000 },
  { codigo: "660310", descripcion: "Tomografía computada", valor: 165000 },
  { codigo: "660411", descripcion: "Resonancia magnética", valor: 280000 },
  { codigo: "750101", descripcion: "Análisis de laboratorio básico", valor: 22000 },
  { codigo: "750205", descripcion: "Hemograma completo", valor: 14500 },
  { codigo: "840205", descripcion: "Endoscopía digestiva alta", valor: 125000 },
  { codigo: "840307", descripcion: "Colonoscopía", valor: 165000 },
  { codigo: "520108", descripcion: "Curación quirúrgica", valor: 32000 },
  { codigo: "520411", descripcion: "Sutura simple", valor: 18500 },
  { codigo: "310205", descripcion: "Cirugía menor ambulatoria", valor: 185000 },
];

const observacionesAuditoria = [
  "Discrepancia en código de práctica",
  "Falta documentación de respaldo",
  "Práctica fuera del nomenclador del financiador",
  "Profesional no inscripto en cartilla",
  "Período de auditoría compartida",
];

/**
 * Genera encuentros de forma determinista a partir de un remito.
 * El mismo remito siempre devuelve los mismos encuentros.
 * Distribuye estados según el estado del remito en HSI.
 */
export function generarEncuentros(remito: RemitoHSI): Encuentro[] {
  const rng = seededRng(remito.id);
  const cantidad = Math.min(remito.cantidadEncuentros, 80); // tope para UI
  const encuentros: Encuentro[] = [];
  let montoAcumulado = 0;
  const valorPromedio = remito.montoTotal / cantidad;

  // Distribución de estados según estado del remito
  let estados: EstadoEncuentro[];
  if (remito.estadoHSI === "creado") {
    estados = Array(cantidad).fill("cargado");
  } else if (remito.estadoHSI === "auditado") {
    estados = Array(cantidad)
      .fill("auditado")
      .map((_, i) =>
        i < cantidad * 0.85 ? "auditado" : i < cantidad * 0.95 ? "ajustado" : "rechazado",
      );
  } else if (remito.estadoHSI === "validado" || remito.estadoHSI === "facturado") {
    estados = Array(cantidad)
      .fill("validado")
      .map((_, i) => (i < cantidad * 0.95 ? "validado" : "excluido"));
  } else {
    estados = Array(cantidad).fill("cargado");
  }

  for (let i = 0; i < cantidad; i++) {
    const fecha = new Date(remito.fechaCreacion);
    fecha.setDate(fecha.getDate() - Math.floor(rng() * 30));

    const nombre = nombres[Math.floor(rng() * nombres.length)];
    const apellido = apellidos[Math.floor(rng() * apellidos.length)];
    const dni = String(20000000 + Math.floor(rng() * 20000000));
    const prestacion = prestaciones[Math.floor(rng() * prestaciones.length)];
    const profesional = profesionales[Math.floor(rng() * profesionales.length)];

    // Variación del valor para que el total se aproxime al monto del remito
    const variacion = 0.7 + rng() * 0.6;
    const monto = Math.round(valorPromedio * variacion);
    montoAcumulado += monto;

    const estado = estados[i] ?? "validado";
    const observacionAuditoria =
      estado === "ajustado" || estado === "rechazado" || estado === "excluido"
        ? observacionesAuditoria[Math.floor(rng() * observacionesAuditoria.length)]
        : undefined;

    encuentros.push({
      id: `${remito.id}-enc-${i + 1}`,
      remitoId: remito.id,
      fecha: fecha.toISOString(),
      pacienteDni: dni,
      pacienteNombre: `${apellido}, ${nombre}`,
      prestacion: prestacion.descripcion,
      codigoNomenclador: prestacion.codigo,
      profesional,
      monto,
      estado,
      observacionAuditoria,
    });
  }

  return encuentros;
}
