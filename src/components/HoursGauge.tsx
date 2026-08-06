import type { Ticket } from '../types';
import { COMPANY_STYLES } from '../config/companies';

interface Props {
  monthLabel: string;
  monthRows: Ticket[];
  budget: number;
}

export function HoursGauge({ monthLabel, monthRows, budget }: Props) {
  const consumed = monthRows.reduce((s, r) => s + (r.horas != null ? Math.abs(r.horas) : 0), 0);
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
        <span className="font-manrope font-bold text-sm">Horas del mes — {monthLabel}</span>
        <span className="font-mono text-[13px] text-ink-soft">
          <b className={`text-[15px] ${consumedColor}`}>{consumed}</b> / {budget} hs consumidas
          <span className="text-ink-faint"> · {remaining} disponibles</span>
        </span>
      </div>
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
    </div>
  );
}
