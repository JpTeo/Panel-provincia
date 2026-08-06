import { useEffect, useState } from 'react';
import type { Estado, Ticket } from '../types';
import { Modal } from './Modal';
import { btnGhost, btnPrimary, errText, fieldHint, fieldInput, fieldLabel } from './ui';
import { formatFecha } from '../lib/date';

interface Props {
  ticket: Ticket | null;
  onClose: () => void;
  onSave: (id: string, patch: { estado: Estado; horas: number | null }) => Promise<void>;
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className={fieldLabel}>{label}</label>
      <div
        className={`bg-bg border border-line-soft rounded-lg px-2.5 py-2.5 text-[13.5px] whitespace-pre-wrap break-words ${
          value ? 'text-ink' : 'text-ink-faint'
        }`}
      >
        {value || '—'}
      </div>
    </div>
  );
}

export function TicketStatusModal({ ticket, onClose, onSave }: Props) {
  const [estado, setEstado] = useState<Estado>('Pendiente');
  const [horas, setHoras] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (ticket) {
      setEstado(ticket.estado);
      setHoras(ticket.horas != null ? String(ticket.horas) : '');
      setErr('');
    }
  }, [ticket]);

  if (!ticket) return null;

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(ticket!.id, { estado, horas: horas === '' ? null : parseFloat(horas) });
      onClose();
    } catch {
      setErr('No se pudo guardar. Probá de nuevo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Actualizar corrección"
      onClose={onClose}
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <ReadonlyField label="Fecha" value={formatFecha(ticket.fecha)} />
        <ReadonlyField label="Web" value={ticket.web} />
      </div>
      <ReadonlyField label="Sección" value={ticket.seccion} />
      <ReadonlyField label="Corrección" value={ticket.correccion} />
      {ticket.img && (
        <div>
          <label className={fieldLabel}>Imagen adjunta</label>
          <img src={ticket.img} className="max-w-full max-h-[180px] rounded-lg border border-line" />
        </div>
      )}
      <ReadonlyField label="Comentarios" value={ticket.comentarios} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className={fieldLabel}>Estado</label>
          <select className={fieldInput} value={estado} onChange={(e) => setEstado(e.target.value as Estado)}>
            <option value="Pendiente">Pendiente</option>
            <option value="En proceso">En proceso</option>
            <option value="Hecho">Hecho</option>
          </select>
        </div>
        <div>
          <label className={fieldLabel}>Tiempo / horas</label>
          <input
            type="number"
            step="0.25"
            min="0"
            className={fieldInput}
            placeholder="1.5"
            value={horas}
            onChange={(e) => setHoras(e.target.value)}
          />
          <p className={fieldHint}>Cargá las horas insumidas (ej: 1.5). Dejalo vacío si aún no se resolvió.</p>
        </div>
      </div>
      {err && <p className={errText}>{err}</p>}
    </Modal>
  );
}
