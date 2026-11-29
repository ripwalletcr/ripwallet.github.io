/** Reglas de la calculadora de aguinaldo (/aguinaldo). Montos en colones, sin decimales. */

/** Parte de lo que queda, después de pagar tarjetas, que va a metas. El resto es para disfrutar. */
export const PORCENTAJE_METAS = 0.7;
/** Primera meta: ahorro inicial para emergencias. */
export const EMERGENCIA_INICIAL = 150_000;
/** Meta completa de emergencias, en meses de gastos. */
export const MESES_EMERGENCIA = 3;

/** Aguinaldo = salarios brutos del periodo entre 12. */
export function calcularAguinaldo(salarios: number[]) {
  const total = salarios.reduce((suma, salario) => suma + salario, 0);
  return { total, aguinaldo: Math.round(total / 12) };
}

export interface Situacion {
  aguinaldo: number;
  /** Deuda total de tarjetas, sin tasa cero. */
  tarjetas: number;
  /** Saldo de cada préstamo o tasa cero. Se pagan del más pequeño al más grande. */
  prestamos: number[];
  /** Lo que ya tiene ahorrado para emergencias. */
  ahorro: number;
  /** null si la persona no sabe cuánto gasta: lo que sobra se queda en emergencias. */
  gastosMes: number | null;
}

export function dividirAguinaldo(s: Situacion) {
  const tarjetas = Math.min(s.aguinaldo, s.tarjetas);
  const restante = s.aguinaldo - tarjetas;
  const metas = Math.round(restante * PORCENTAJE_METAS);
  const disfrutar = restante - metas;

  let disponible = metas;
  const asignar = (necesario: number) => {
    const monto = Math.min(disponible, Math.max(0, necesario));
    disponible -= monto;
    return monto;
  };

  // 1. Primeros ₡150,000 de emergencias
  const faltaInicial = Math.max(0, EMERGENCIA_INICIAL - s.ahorro);
  const inicial = asignar(faltaInicial);

  // 2. Salir de préstamos, del más pequeño al más grande
  const prestamos = [...s.prestamos]
    .sort((a, b) => a - b)
    .map((saldo) => {
      const pago = asignar(saldo);
      return { saldo, pago, falta: saldo - pago };
    });
  const pagoPrestamos = prestamos.reduce((suma, p) => suma + p.pago, 0);
  const despuesDePrestamos = disponible;

  // 3. Completar 3 meses de gastos, contando el ahorro que ya existe y el paso 1
  const metaCompleta = s.gastosMes === null ? null : s.gastosMes * MESES_EMERGENCIA;
  const faltaCompleta =
    metaCompleta === null ? null : Math.max(0, metaCompleta - s.ahorro - inicial);
  const completa = asignar(faltaCompleta ?? disponible);

  // 4. Invertir lo que queda de las metas
  const invertir = disponible;

  return {
    tarjetas,
    faltaTarjetas: s.tarjetas - tarjetas,
    restante,
    metas,
    disfrutar,
    inicial,
    faltaInicial: faltaInicial - inicial,
    prestamos,
    pagoPrestamos,
    despuesDePrestamos,
    metaCompleta,
    completa,
    faltaCompleta: faltaCompleta === null ? null : faltaCompleta - completa,
    invertir,
  };
}
