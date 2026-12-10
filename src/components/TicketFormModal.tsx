import { useEffect, useState, type ChangeEvent } from 'react';
import type { CompanyKey, NewTicket, Ticket } from '../types';
import { Modal } from './Modal';
import { btnGhost, btnIcon, btnPrimary, errText, fieldHint, fieldInput, fieldLabel } from './ui';
import { resizeImage } from '../lib/image';
import { COMPANY_KEYS } from '../config/companies';

interface Props {
  ticket: Ticket | null; // null = alta
  defaultCompany: CompanyKey;
  onClose: () => void;
  onSave: (data: NewTicket, editingId: string | null) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  /** Si es true, la empresa se elige en el formulario (uso del admin / Teo Coop). */
  companySelectable?: boolean;
}

export function TicketFormModal({ ticket, defaultCompany, onClose, onSave, onDelete, companySelectable = false }: Props) {
  const [fecha, setFecha] = useState('');
  // Para clientes la empresa la fija el login, nunca se elige a mano: las reglas de Firestore
  // exigen que `web` coincida con `request.auth.token.company` al crear. El admin sí puede elegirla.
  const [selectedWeb, setSelectedWeb] = useState<CompanyKey>(defaultCompany);
  const web = ticket ? ticket.web : companySelectable ? selectedWeb : defaultCompany;
  const [seccion, setSeccion] = useState('');
  const [correccion, setCorreccion] = useState('');
  const [comentarios, setComentarios] = useState('');
  const [img, setImg] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFecha(ticket ? ticket.fecha : new Date().toISOString().slice(0, 10));
    setSeccion(ticket ? ticket.seccion : '');
    setCorreccion(ticket ? ticket.correccion : '');
    setComentarios(ticket ? ticket.comentarios : '');
    setImg(ticket ? ticket.img : null);
    setErr('');
  }, [ticket]);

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
    if (!ticket || !onDelete) return;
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
          {ticket && onDelete && (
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
          {companySelectable && !ticket ? (
            <select className={fieldInput} value={selectedWeb} onChange={(e) => setSelectedWeb(e.target.value as CompanyKey)}>
              {COMPANY_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          ) : (
            <input type="text" className={`${fieldInput} bg-line/40 text-ink-soft`} value={web} disabled readOnly />
          )}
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
