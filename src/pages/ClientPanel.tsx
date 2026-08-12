import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  createTicket,
  deleteTicket,
  subscribeHoursConfig,
  subscribeTickets,
  updateTicket,
} from "../lib/tickets";
import type { NewTicket, Ticket } from "../types";
import { monthKey, monthLabel } from "../lib/date";
import { HoursGauge } from "../components/HoursGauge";
import { MonthSelect } from "../components/MonthSelect";
import { TicketsTable } from "../components/TicketsTable";
import { TicketFormModal } from "../components/TicketFormModal";
import { Lightbox } from "../components/Lightbox";
import { Toast } from "../components/Toast";
import { useToast } from "../hooks/useToast";
import { btnGhost, btnPrimary } from "../components/ui";
import Footer from "../components/Footer";

export function ClientPanel() {
  const { session, logout } = useAuth();
  const company = session?.role === "cliente" ? session.company : null;
  const { toastMessage, showToast } = useToast();

  // El bolsón de horas es compartido entre las 4 empresas, por eso `rows` no se filtra por
  // empresa: se necesita ver el consumo total del mes para calcular el gauge. La tabla sí
  // se limita a los tickets de la empresa logueada.
  const [rows, setRows] = useState<Ticket[]>([]);
  const [budget, setBudget] = useState(10);
  const [activeMonth, setActiveMonth] = useState(monthKey(new Date()));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Ticket | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    return subscribeTickets(setRows, (err) => {
      console.error(err);
      showToast("No se pudieron cargar los registros.");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company]);

  useEffect(() => {
    return subscribeHoursConfig(
      (c) => setBudget(c.budget),
      (err) => {
        console.error(err);
        showToast("No se pudo cargar la configuración.");
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const months = useMemo(() => {
    const keys = new Set([monthKey(new Date())]);
    rows.forEach((r) => {
      if (r.fecha) keys.add(monthKey(new Date(r.fecha + "T00:00:00")));
    });
    return [...keys].sort().reverse();
  }, [rows]);

  const monthRows = useMemo(
    () =>
      rows.filter(
        (r) =>
          r.fecha && monthKey(new Date(r.fecha + "T00:00:00")) === activeMonth
      ),
    [rows, activeMonth]
  );

  // La tabla muestra los tickets de las 4 empresas (permitido por las reglas de Firestore);
  // solo se restringe qué puede editar/crear cada cliente, no qué puede ver.
  const sortedRows = useMemo(
    () =>
      [...monthRows].sort(
        (a, b) => a.fecha.localeCompare(b.fecha) || a.createdAt - b.createdAt
      ),
    [monthRows]
  );

  function openNew() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(t: Ticket) {
    setEditing(t);
    setModalOpen(true);
  }

  async function handleSave(data: NewTicket, editingId: string | null) {
    if (editingId) await updateTicket(editingId, data);
    else await createTicket(data);
    showToast("Guardado.");
  }

  async function handleDelete(id: string) {
    await deleteTicket(id);
    showToast("Eliminado.");
  }

  if (!company) return null;

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div className="w-[1180px] mx-auto px-5 pt-7 pb-20 ">
        <header className="flex justify-between items-end gap-5 mb-[22px] flex-wrap">
          <div>
            <p className="font-mono text-[11px] tracking-[.08em] uppercase text-primary font-semibold mb-1.5">
              Provincia Servicios Financieros · Mantenimiento evolutivo
            </p>
            <h1 className="font-manrope font-extrabold text-2xl m-0 text-ink tracking-tight">
              {company}
            </h1>
            <p className="text-ink-soft text-[13.5px] mt-1">
              Registro de correcciones y horas del bolsón mensual.
            </p>
          </div>
          <div className="flex gap-2">
            <button className={btnPrimary} onClick={openNew}>
              + Nueva corrección
            </button>
            <button className={btnGhost} onClick={logout}>
              Salir
            </button>
          </div>
        </header>

        <HoursGauge
          monthLabel={monthLabel(activeMonth)}
          monthRows={monthRows}
          budget={budget}
        />

        <div className="flex justify-end items-center gap-3.5 mb-3.5 flex-wrap">
          <MonthSelect
            months={months}
            active={activeMonth}
            onChange={setActiveMonth}
          />
        </div>

        <TicketsTable
          rows={sortedRows}
          emptyTitle="No hay correcciones cargadas"
          emptyHint='Probá otro mes, o agregá la primera con "+ Nueva corrección".'
          editLabel="Editar"
          onEdit={openEdit}
          onImageClick={setLightboxSrc}
          canEdit={(r) => r.web === company}
        />

        {modalOpen && (
          <TicketFormModal
            ticket={editing}
            defaultCompany={company}
            onClose={() => setModalOpen(false)}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        )}
        <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
        <Toast message={toastMessage} />
      </div>
      <Footer />
    </div>
  );
}
