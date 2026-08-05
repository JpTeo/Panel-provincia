import type { CompanyKey } from '../types';
import { COMPANIES } from '../config/companies';

interface Props {
  active: CompanyKey | 'Todas';
  onChange: (v: CompanyKey | 'Todas') => void;
}

export function CompanyTabs({ active, onChange }: Props) {
  const opts: (CompanyKey | 'Todas')[] = ['Todas', ...COMPANIES.map((c) => c.key)];
  return (
    <div className="flex gap-1.5 flex-wrap">
      {opts.map((w) => (
        <button
          key={w}
          onClick={() => onChange(w)}
          className={`px-[13px] py-[7px] rounded-lg text-[13px] font-semibold border cursor-pointer ${
            active === w
              ? 'bg-surface border-line text-ink shadow-card'
              : 'border-transparent text-ink-soft hover:bg-line-soft'
          }`}
        >
          {w}
        </button>
      ))}
    </div>
  );
}
