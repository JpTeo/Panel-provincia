import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  createTicket,
  setHoursConfig,
  subscribeHoursConfig,
  subscribeTickets,
  updateTicket,
} from "../lib/tickets";
import { notifyTicketEvent } from "../lib/notify";
import type { CompanyKey, Estado, NewTicket, Ticket } from "../types";
import { monthKey } from "../lib/date";
import { HoursGauge } from "../components/HoursGauge";
import { CompanyTabs } from "../components/CompanyTabs";
import { MonthSelect } from "../components/MonthSelect";
import { TicketsTable } from "../components/TicketsTable";
import { TicketStatusModal } from "../components/TicketStatusModal";
import { ConfigModal } from "../components/ConfigModal";
import { Lightbox } from "../components/Lightbox";
import { Toast } from "../components/Toast";
import { useToast } from "../hooks/useToast";
import { btnGhost, btnPrimary } from "../components/ui";
import { TicketFormModal } from "../components/TicketFormModal";
import { COMPANY_KEYS } from "../config/companies";

export function AdminPanel() {
  const { logout } = useAuth();
  const { toastMessage, showToast } = useToast();

  const [rows, setRows] = useState<Ticket[]>([]);
  const [budget, setBudget] = useState(10);
  const [activeWeb, setActiveWeb] = useState<CompanyKey | "Todas">("Todas");
  const [activeMonth, setActiveMonth] = useState(monthKey(new Date()));
  const [editing, setEditing] = useState<Ticket | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    return subscribeTickets(setRows, (err) => {
      console.error(err);
      showToast("No se pudieron cargar los registros.");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const filteredRows = useMemo(
    () =>
      monthRows
        .filter((r) => activeWeb === "Todas" || r.web === activeWeb)
        .sort(
          (a, b) => a.fecha.localeCompare(b.fecha) || a.createdAt - b.createdAt
        ),
    [monthRows, activeWeb]
  );

  async function handleSaveStatus(
    id: string,
    patch: { estado: Estado; horas: number | null }
  ) {
    await updateTicket(id, patch);
    void notifyTicketEvent(id, "status_changed");
    showToast("Actualizado.");
  }

  async function handleCreate(data: NewTicket) {
    await createTicket(data);
    showToast("Guardado.");
  }

  async function handleSaveConfig(newBudget: number) {
    await setHoursConfig({ budget: newBudget });
    showToast("Configuración guardada.");
  }

  return (
    <div className="max-w-[1180px] mx-auto px-5 pt-7 pb-20">
      <header className="flex justify-between items-end gap-5 mb-[22px] flex-wrap">
        <div>
          <p className="font-mono text-[11px] tracking-[.08em] uppercase text-primary font-semibold mb-1.5">
            Provincia Servicios Financieros · Panel interno de mantenimiento
          </p>
          <h1 className="font-manrope font-extrabold text-2xl m-0 text-ink tracking-tight">
            Fondos · Bursátil · Servicios Financieros · Fideicomisos
          </h1>
          <p className="text-ink-soft text-[13.5px] mt-1">
            Seguimiento de correcciones reportadas: asignación de estado y
            horas.
          </p>
        </div>
        <div className="flex gap-2">
          <button className={btnPrimary} onClick={() => setNewOpen(true)}>
            + Nueva corrección
          </button>
          <button className={btnGhost} onClick={() => setConfigOpen(true)}>
            ⚙ Configurar
          </button>
          <button className={btnGhost} onClick={logout}>
            Salir
          </button>
        </div>
      </header>

      <HoursGauge
        month={activeMonth}
          allRows={rows}
        monthRows={monthRows}
        budget={budget}
      />

      <div className="flex justify-between items-center gap-3.5 mb-3.5 flex-wrap">
        <CompanyTabs active={activeWeb} onChange={setActiveWeb} />
        <MonthSelect
          months={months}
          active={activeMonth}
          onChange={setActiveMonth}
        />
      </div>

      <TicketsTable
        rows={filteredRows}
        emptyTitle="No hay correcciones cargadas"
        emptyHint='Probá otro mes o empresa, o cargá una con "+ Nueva corrección".'
        editLabel="Actualizar estado / horas"
        onEdit={setEditing}
        onImageClick={setLightboxSrc}
      />

      <TicketStatusModal
        ticket={editing}
        onClose={() => setEditing(null)}
        onSave={handleSaveStatus}
      />
      {newOpen && (
        <TicketFormModal
          ticket={null}
          defaultCompany={activeWeb === "Todas" ? COMPANY_KEYS[0] : activeWeb}
          companySelectable
          onClose={() => setNewOpen(false)}
          onSave={(data) => handleCreate(data)}
        />
      )}
      {configOpen && (
        <ConfigModal
          budget={budget}
          onClose={() => setConfigOpen(false)}
          onSave={handleSaveConfig}
        />
      )}
      <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      <Toast message={toastMessage} />
    </div>
  );
}
