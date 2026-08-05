import { monthLabel } from '../lib/date';

interface Props {
  months: string[];
  active: string;
  onChange: (v: string) => void;
}

export function MonthSelect({ months, active, onChange }: Props) {
  return (
    <select
      className="font-inter text-[13px] font-medium px-2.5 py-2 rounded-lg border border-line bg-surface text-ink"
      value={active}
      onChange={(e) => onChange(e.target.value)}
    >
      {months.map((m) => (
        <option key={m} value={m}>
          {monthLabel(m)}
        </option>
      ))}
    </select>
  );
}
