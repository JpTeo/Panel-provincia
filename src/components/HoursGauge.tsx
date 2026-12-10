import type { Ticket } from '../types';
import { COMPANY_STYLES } from '../config/companies';
import { monthLabel as formatMonth } from '../lib/date';
import { buildMonthBalances } from '../lib/hours';

interface Props {
  month: string; // YYYY-MM
  allRows: Ticket[]; // todos los tickets, para calcular las horas acumuladas de meses anteriores
  monthRows: Ticket[];
  budget: number;
}

export function HoursGauge({ month, allRows, monthRows, budget: monthlyBudget }: Props) {
  const balances = buildMonthBalances(allRows, monthlyBudget, month);
  const current = balances[balances.length - 1];
  const history = balances.slice(0, -1).reverse();
  const carryIn = current.carryIn;
  const budget = current.available; // bolsón del mes + acumulado
  const consumed = current.consumed;
  const remaining = +(budget - consumed).toFixed(2);
  const segRows = monthRows
    .filter((r): r is Ticket & { horas: number } => r.horas != null && r.horas !== 0)
    .sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''));
  const totalForWidth = Math.max(budget, consumed, 0.0001);
  const usedCompanies = [...new Set(segRows.map((r) => r.web))];

  const consumedColor = remaining < 0 ? 'text-danger' : remaining <= budget * 0.2 ? 'text-proceso' : 'text-hecho';

  return (
    <div className="bg-surface border border-line rounded-[10px] px-5 py-[18px] mb-[22px] shadow-card">
      <div className="flex justify-between items-baseline flex-wrap gap-2.5 mb-3">
        <span className="font-manrope font-bold text-sm">Horas del mes — {formatMonth(month)}</span>
        <span className="font-mono text-[13px] text-ink-soft">
          <b className={`text-[15px] ${consumedColor}`}>{consumed}</b> / {budget} hs consumidas
          <span className="text-ink-faint"> · {remaining} disponibles</span>
        </span>
      </div>
      <p className="text-xs text-ink-soft mb-3 -mt-1.5">
        Bolsón mensual <b className="text-ink">{monthlyBudget} hs</b>
        {' + '}
        <b className={carryIn > 0 ? 'text-hecho' : 'text-ink'}>{carryIn} hs</b> acumuladas de meses anteriores
        {' = '}
        <b className="text-ink">{budget} hs</b> disponibles este mes
      </p>
      <div className="gauge-track relative h-[22px] rounded-md overflow-hidden flex border border-line">
        {segRows.map((r) => (
          <div
            key={r.id}
            title={`${r.web} · ${r.seccion || ''} · ${Math.abs(r.horas)} hs`}
            className={`h-full min-w-[2px] hover:brightness-110 transition-[filter] ${COMPANY_STYLES[r.web].bg}`}
            style={{ width: `${(Math.abs(r.horas) / totalForWidth) * 100}%` }}
          />
        ))}
        {consumed > budget && (
          <div
            title="Horas por encima del bolsón mensual"
            className="gauge-overflow h-full opacity-85"
            style={{ width: `${((consumed - budget) / totalForWidth) * 100}%` }}
          />
        )}
      </div>
      <div className="flex gap-4 mt-[11px] flex-wrap">
        {usedCompanies.map((w) => (
          <span key={w} className="flex items-center gap-1.5 text-xs text-ink-soft">
            <span className={`w-[9px] h-[9px] rounded-sm ${COMPANY_STYLES[w].dot}`} />
            {w}
          </span>
        ))}
        <span className="flex items-center gap-1.5 text-xs text-ink-soft">
          <span className="w-[9px] h-[9px] rounded-sm bg-white border border-line" />
          Disponible
        </span>
      </div>
      {history.length > 0 && (
        <details className="mt-3 text-xs text-ink-soft">
          <summary className="cursor-pointer font-semibold text-primary select-none">
            Ver detalle de horas acumuladas
          </summary>
          <table className="mt-2 w-full max-w-[640px] border-collapse font-mono">
            <thead>
              <tr className="text-left text-ink-faint">
                <th className="py-1 pr-3 font-semibold">Mes</th>
                <th className="py-1 pr-3 font-semibold text-right">Bolsón</th>
                <th className="py-1 pr-3 font-semibold text-right">Acumulado</th>
                <th className="py-1 pr-3 font-semibold text-right">Disponible</th>
                <th className="py-1 pr-3 font-semibold text-right">Consumido</th>
                <th className="py-1 font-semibold text-right">Sobrante</th>
              </tr>
            </thead>
            <tbody>
              {history.map((b) => (
                <tr key={b.month} className="border-t border-line-soft">
                  <td className="py-1 pr-3 font-inter">{formatMonth(b.month)}</td>
                  <td className="py-1 pr-3 text-right">{b.budget}</td>
                  <td className="py-1 pr-3 text-right">{b.carryIn}</td>
                  <td className="py-1 pr-3 text-right">{b.available}</td>
                  <td className={`py-1 pr-3 text-right ${b.consumed > b.available ? 'text-danger' : ''}`}>{b.consumed}</td>
                  <td className="py-1 text-right text-hecho font-semibold">{b.leftover}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-ink-faint">
            Lo que sobra de un mes se suma al siguiente. Si un mes se excede, el exceso no se descuenta del mes siguiente.
          </p>
        </details>
      )}
    </div>
  );
}
