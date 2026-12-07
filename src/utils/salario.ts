/** Reglas de la calculadora de salario (/salario). Vigentes para 2026. */

/** Cuotas de la persona trabajadora sobre el salario bruto (CCSS y Banco Popular). */
export const CARGAS = [
  { clave: "sem", nombre: "CCSS: Seguro de Salud (SEM)", tasa: 0.055 },
  { clave: "ivm", nombre: "CCSS: Pensiones (IVM)", tasa: 0.0433 },
  { clave: "bp", nombre: "Banco Popular", tasa: 0.01 },
] as const;

/**
 * Tramos mensuales del impuesto al salario 2026, en colones (Decreto 45333-H).
 * Cada tasa se cobra solo sobre la parte del salario que cae en su tramo.
 */
export const TRAMOS = [
  { desde: 0, hasta: 918_000, tasa: 0 },
  { desde: 918_000, hasta: 1_347_000, tasa: 0.1 },
  { desde: 1_347_000, hasta: 2_364_000, tasa: 0.15 },
  { desde: 2_364_000, hasta: 4_727_000, tasa: 0.2 },
  { desde: 4_727_000, hasta: Infinity, tasa: 0.25 },
];

/** Impuesto al salario en colones, con el detalle de cada tramo que aplica. */
export function calcularRenta(brutoColones: number) {
  const tramos = TRAMOS.filter((t) => t.tasa > 0 && brutoColones > t.desde).map((t) => {
    const base = Math.min(brutoColones, t.hasta) - t.desde;
    return { ...t, base, monto: base * t.tasa };
  });
  return { total: tramos.reduce((suma, t) => suma + t.monto, 0), tramos };
}

/** División ideal del salario neto. Cada parte incluye una subparte. */
export const DIVISION = [
  { clave: "basicos", nombre: "Gastos básicos", tasa: 0.5, sub: { nombre: "Alquiler o hipoteca", tasa: 0.25 } },
  { clave: "metas", nombre: "Ahorros y metas", tasa: 0.3, sub: { nombre: "Inversiones de jubilación", tasa: 0.15 } },
  { clave: "lujos", nombre: "Lujos", tasa: 0.2 },
] as const;

export interface Entrada {
  /** Salario bruto mensual en la moneda elegida. */
  bruto: number;
  /** Colones por cada unidad de la moneda. 1 para colones. */
  tipoCambio: number;
  /** Aporte a la asociación solidarista, en porcentaje del bruto (5 = 5%). */
  asociacion: number;
}

/** Montos en la moneda elegida, sin redondear. */
export function calcularSalario({ bruto, tipoCambio, asociacion }: Entrada) {
  const cargas = CARGAS.map((c) => ({ ...c, monto: bruto * c.tasa }));
  // Los tramos están en colones: se convierte el salario y se devuelve el impuesto a la moneda.
  const renta = tipoCambio > 0 ? calcularRenta(bruto * tipoCambio) : null;
  const tramos =
    renta?.tramos.map((t) => ({ ...t, monto: t.monto / tipoCambio })) ?? [];
  const impuesto = renta ? renta.total / tipoCambio : 0;
  const solidarista = bruto * (asociacion / 100);
  const rebajas = cargas.reduce((s, c) => s + c.monto, 0) + impuesto + solidarista;
  return {
    cargas,
    tramos,
    impuesto,
    solidarista,
    rebajas,
    neto: Math.max(0, bruto - rebajas),
  };
}
