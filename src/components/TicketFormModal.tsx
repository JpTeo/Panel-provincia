import { useEffect, useState, type ChangeEvent } from 'react';
import type { CompanyKey, NewTicket, Ticket } from '../types';
import { Modal } from './Modal';
import { btnGhost, btnIcon, btnPrimary, errText, fieldHint, fieldInput, fieldLabel } from './ui';
import { COMPANIES } from '../config/companies';
import { resizeImage } from '../lib/image';

interface Props {
  ticket: Ticket | null; // null = alta
  defaultCompany?: CompanyKey;
  onClose: () => void;
  onSave: (data: NewTicket, editingId: string | null) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TicketFormModal({ ticket, defaultCompany, onClose, onSave, onDelete }: Props) {
  const [fecha, setFecha] = useState('');
  const [web, setWeb] = useState<CompanyKey>(defaultCompany ?? 'Fondos');
  const [seccion, setSeccion] = useState('');
  const [correccion, setCorreccion] = useState('');
  const [comentarios, setComentarios] = useState('');
  const [img, setImg] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFecha(ticket ? ticket.fecha : new Date().toISOString().slice(0, 10));
    setWeb(ticket ? ticket.web : (defaultCompany ?? 'Fondos'));
    setSeccion(ticket ? ticket.seccion : '');
    setCorreccion(ticket ? ticket.correccion : '');
    setComentarios(ticket ? ticket.comentarios : '');
    setImg(ticket ? ticket.img : null);
    setErr('');
  }, [ticket, defaultCompany]);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImg(await resizeImage(file));
    } catch {
      setErr('No se pudo procesar la imagen.');
    }
  }

  async function handleSave() {
    if (!fecha || !seccion.trim() || !correccion.trim()) {
      setErr('Completá fecha, sección y corrección.');
      return;
    }
    setSaving(true);
    try {
      await onSave(
        { fecha, web, seccion: seccion.trim(), correccion: correccion.trim(), comentarios: comentarios.trim(), img },
        ticket?.id ?? null,
      );
      onClose();
    } catch {
      setErr('No se pudo guardar. Probá de nuevo.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!ticket) return;
    if (!confirm('¿Eliminar esta corrección?')) return;
    setSaving(true);
    try {
      await onDelete(ticket.id);
      onClose();
    } catch {
      setErr('No se pudo eliminar. Probá de nuevo.');
      setSaving(false);
    }
  }

  return (
    <Modal
      title={ticket ? 'Editar corrección' : 'Nueva corrección'}
      onClose={onClose}
      footer={
        <>
          {ticket && (
            <button className={`${btnGhost} text-danger`} onClick={handleDelete} disabled={saving}>
              Eliminar
            </button>
          )}
          <div className="flex gap-2 ml-auto">
            <button className={btnGhost} onClick={onClose}>
              Cancelar
            </button>
            <button className={btnPrimary} onClick={handleSave} disabled={saving}>
              Guardar
            </button>
          </div>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className={fieldLabel}>Fecha</label>
          <input type="date" className={fieldInput} value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </div>
        <div>
          <label className={fieldLabel}>Web</label>
          <select className={fieldInput} value={web} onChange={(e) => setWeb(e.target.value as CompanyKey)}>
            {COMPANIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={fieldLabel}>Sección</label>
        <input
          type="text"
          className={fieldInput}
          placeholder="Ej: Home, Qué hacemos, Noticias..."
          value={seccion}
          onChange={(e) => setSeccion(e.target.value)}
        />
      </div>
      <div>
        <label className={fieldLabel}>Corrección</label>
        <textarea
          className={`${fieldInput} resize-y min-h-16`}
          placeholder="Describí qué hay que modificar o el bug encontrado"
          value={correccion}
          onChange={(e) => setCorreccion(e.target.value)}
        />
      </div>
      <div>
        <label className={fieldLabel}>Adjuntar imagen</label>
        <div className="flex items-center gap-3">
          <input type="file" accept="image/*" onChange={handleFile} />
          {img && <img src={img} className="w-[54px] h-[54px] rounded-lg object-cover border border-line" />}
          {img && (
            <button type="button" className={btnIcon} onClick={() => setImg(null)}>
              ✕
            </button>
          )}
        </div>
        <p className={fieldHint}>Opcional. Se guarda comprimida para no pesar el registro.</p>
      </div>
      <div>
        <label className={fieldLabel}>Comentarios</label>
        <textarea
          className={`${fieldInput} resize-y min-h-16`}
          placeholder="Notas adicionales, contexto, links..."
          value={comentarios}
          onChange={(e) => setComentarios(e.target.value)}
        />
      </div>
      {err && <p className={errText}>{err}</p>}
    </Modal>
  );
}
