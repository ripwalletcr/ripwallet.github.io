/** Reglas de la calculadora de aguinaldo (/aguinaldo). Montos en colones, sin decimales. */

/** Parte de lo que queda, después de pagar tarjetas, que va a metas. El resto es para disfrutar. */
export const PORCENTAJE_METAS = 0.7;
/** Primera meta: ahorro inicial para emergencias. */
export const EMERGENCIA_INICIAL = 150_000;
/**
 * Con deudas de tarjetas, primero se separa un mes de gastos esenciales. Si ese mes
 * supera esta parte del aguinaldo, se separa EMERGENCIA_INICIAL.
 */
export const LIMITE_RESERVA = 0.5;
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
  /**
   * Gastos esenciales por mes. null si la persona no sabe: la reserva es
   * EMERGENCIA_INICIAL y lo que sobra de las metas se queda en emergencias.
   */
  gastosMes: number | null;
}

/** Cuánto debe tener ahorrado la persona antes de usar el aguinaldo para pagar tarjetas. */
function calcularMetaReserva(aguinaldo: number, gastosMes: number | null) {
  if (gastosMes === null) return EMERGENCIA_INICIAL;
  if (gastosMes <= aguinaldo * LIMITE_RESERVA) return gastosMes;
  // Nunca más de un mes de gastos.
  return Math.min(gastosMes, EMERGENCIA_INICIAL);
}

export function dividirAguinaldo(s: Situacion) {
  // Reserva antes de pagar tarjetas. El ahorro que ya existe cuenta.
  const metaReserva =
    s.tarjetas > 0 ? calcularMetaReserva(s.aguinaldo, s.gastosMes) : 0;
  const faltaReserva = Math.max(0, metaReserva - s.ahorro);
  const reserva = Math.min(s.aguinaldo, faltaReserva);
  const ahorro = s.ahorro + reserva;

  const tarjetas = Math.min(s.aguinaldo - reserva, s.tarjetas);
  const restante = s.aguinaldo - reserva - tarjetas;
  const metas = Math.round(restante * PORCENTAJE_METAS);
  const disfrutar = restante - metas;

  let disponible = metas;
  const asignar = (necesario: number) => {
    const monto = Math.min(disponible, Math.max(0, necesario));
    disponible -= monto;
    return monto;
  };

  // 1. Primeros ₡150,000 de emergencias
  const faltaInicial = Math.max(0, EMERGENCIA_INICIAL - ahorro);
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

  // 3. Completar 3 meses de gastos, contando el ahorro, la reserva y el paso 1
  const metaCompleta = s.gastosMes === null ? null : s.gastosMes * MESES_EMERGENCIA;
  const faltaCompleta =
    metaCompleta === null ? null : Math.max(0, metaCompleta - ahorro - inicial);
  const completa = asignar(faltaCompleta ?? disponible);

  // 4. Invertir lo que queda de las metas
  const invertir = disponible;

  return {
    metaReserva,
    reserva,
    faltaReserva: faltaReserva - reserva,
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
