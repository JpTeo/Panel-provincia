import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { btnGhost, btnPrimary, fieldInput, fieldLabel } from './ui';

interface Props {
  budget: number;
  onClose: () => void;
  onSave: (budget: number) => Promise<void>;
}

export function ConfigModal({ budget, onClose, onSave }: Props) {
  const [value, setValue] = useState(String(budget));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValue(String(budget));
  }, [budget]);

  async function handleSave() {
    const v = parseFloat(value);
    setSaving(true);
    try {
      await onSave(isNaN(v) ? 10 : v);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Configurar bolsón de horas"
      onClose={onClose}
      maxWidth="max-w-[380px]"
      footer={
        <div className="flex gap-2 ml-auto">
          <button className={btnGhost} onClick={onClose}>
            Cancelar
          </button>
          <button className={btnPrimary} onClick={handleSave} disabled={saving}>
            Guardar
          </button>
        </div>
      }
    >
      <div>
        <label className={fieldLabel}>Horas mensuales totales (las 4 empresas)</label>
        <input type="number" step="0.5" className={fieldInput} value={value} onChange={(e) => setValue(e.target.value)} />
      </div>
    </Modal>
  );
}
