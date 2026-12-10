import type { Ticket } from '../types';
import { monthKey } from './date';

export interface MonthBalance {
  month: string; // YYYY-MM
  budget: number; // bolsón del mes
  carryIn: number; // horas acumuladas que vienen de meses anteriores
  available: number; // budget + carryIn
  consumed: number;
  leftover: number; // lo que sobra y pasa al mes siguiente (nunca negativo)
}

export function ticketHours(r: Ticket): number {
  return r.horas != null ? Math.abs(r.horas) : 0;
}

function nextMonth(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m, 1));
}

const round = (n: number) => +n.toFixed(2);

// Calcula el saldo mes a mes desde el primer mes con tickets hasta `untilMonth` (inclusive).
// Las horas que sobran en un mes se acumulan al siguiente; si un mes se excede, el exceso
// NO se descuenta del mes siguiente (el acumulado arranca en 0).
// Nota: se usa el bolsón configurado actual para todos los meses, porque no se guarda historial.
export function buildMonthBalances(rows: Ticket[], budget: number, untilMonth: string): MonthBalance[] {
  const consumedByMonth = new Map<string, number>();
  for (const r of rows) {
    if (!r.fecha) continue;
    const k = monthKey(new Date(r.fecha + 'T00:00:00'));
    consumedByMonth.set(k, (consumedByMonth.get(k) ?? 0) + ticketHours(r));
  }
  const first = [...consumedByMonth.keys(), untilMonth].sort()[0];

  const out: MonthBalance[] = [];
  let carry = 0;
  for (let k = first; k <= untilMonth; k = nextMonth(k)) {
    const consumed = round(consumedByMonth.get(k) ?? 0);
    const available = round(budget + carry);
    const leftover = round(Math.max(0, available - consumed));
    out.push({ month: k, budget, carryIn: round(carry), available, consumed, leftover });
    carry = leftover;
  }
  return out;
}
