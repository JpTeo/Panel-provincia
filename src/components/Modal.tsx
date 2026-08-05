import type { ReactNode } from 'react';
import { btnIcon } from './ui';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
  maxWidth?: string;
}

export function Modal({ title, onClose, children, footer, maxWidth = 'max-w-[560px]' }: Props) {
  return (
    <div
      className="fixed inset-0 bg-[rgba(16,32,44,.45)] flex items-center justify-center z-50 p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`bg-surface rounded-xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto shadow-[0_20px_60px_-20px_rgba(0,0,0,.35)]`}>
        <div className="flex justify-between items-center px-[22px] py-[18px] border-b border-line">
          <h2 className="font-manrope text-base m-0">{title}</h2>
          <button onClick={onClose} className={btnIcon}>
            ✕
          </button>
        </div>
        <div className="px-[22px] py-5 grid gap-3.5">{children}</div>
        <div className="px-[22px] py-4 border-t border-line flex justify-between items-center gap-2.5">{footer}</div>
      </div>
    </div>
  );
}
