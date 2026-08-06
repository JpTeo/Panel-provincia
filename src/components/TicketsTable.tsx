import type { Ticket } from "../types";
import { COMPANY_STYLES, ESTADO_STYLES } from "../config/companies";
import { formatFecha } from "../lib/date";
import { btnIcon } from "./ui";

interface Props {
  rows: Ticket[];
  emptyTitle: string;
  emptyHint: string;
  editLabel: string;
  onEdit: (row: Ticket) => void;
  onImageClick: (src: string) => void;
  /** Si se pasa, oculta el botón de editar en las filas donde devuelve false (ej: cliente
   *  viendo tickets de otra empresa, que puede leer pero no tocar). Si se omite, siempre se muestra. */
  canEdit?: (row: Ticket) => boolean;
}

const thClass =
  "text-left text-[11px] tracking-wide uppercase text-ink-faint font-semibold px-3.5 py-3 border-b border-line bg-[#FBFCFD] whitespace-nowrap";
const tdClass = "px-3.5 py-3 border-b border-line-soft align-top text-[13.5px]";

export function TicketsTable({
  rows,
  emptyTitle,
  emptyHint,
  editLabel,
  onEdit,
  onImageClick,
  canEdit,
}: Props) {
  if (rows.length === 0) {
    return (
      <div className="bg-surface border border-line rounded-[10px] shadow-card overflow-hidden">
        <div className="py-[60px] px-5 text-center text-ink-soft">
          <b className="block text-ink font-manrope text-[15px] mb-[5px]">
            {emptyTitle}
          </b>
          {emptyHint}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-line rounded-[10px] shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse min-w-[980px]">
          <thead>
            <tr>
              {[
                "Fecha",
                "Web",
                "Sección",
                "Corrección",
                "Img",
                "Comentarios",
                "Estado",
                "Tiempo / hs",
                "",
              ].map((h) => (
                <th key={h} className={thClass}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const horasClass = r.horas == null ? "" : "text-hecho";
              const web = COMPANY_STYLES[r.web];
              const estado = ESTADO_STYLES[r.estado];
              return (
                <tr key={r.id} className="hover:bg-[#FAFBFC]">
                  <td className={tdClass}>{formatFecha(r.fecha)}</td>
                  <td className={tdClass}>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${web.softBg} ${web.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${web.dot}`} />
                      {r.web}
                    </span>
                  </td>
                  <td className={tdClass}>{r.seccion}</td>
                  <td className={`${tdClass} max-w-[240px]`}>
                    <div className="whitespace-pre-wrap break-words">
                      {r.correccion}
                    </div>
                  </td>
                  <td className={tdClass}>
                    {r.img ? (
                      <img
                        src={r.img}
                        onClick={() => onImageClick(r.img!)}
                        className="w-[34px] h-[34px] rounded-md object-cover border border-line cursor-zoom-in"
                      />
                    ) : (
                      <span className="text-ink-faint text-xs">—</span>
                    )}
                  </td>
                  <td className={`${tdClass} max-w-[200px] text-ink-soft`}>
                    <div className="whitespace-pre-wrap break-words">
                      {r.comentarios}
                    </div>
                    {r.createdBy && (
                      <div className="text-[11px] text-ink-faint mt-1">
                        Cargado por {r.createdBy.email}
                        {r.createdBy.role === "admin"
                          ? " (Provincia Servicios Financieros)"
                          : ""}
                      </div>
                    )}
                  </td>
                  <td className={tdClass}>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${estado.softBg} ${estado.text}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${estado.dot}`}
                      />
                      {r.estado}
                    </span>
                  </td>
                  <td
                    className={`${tdClass} font-mono font-semibold ${horasClass}`}
                  >
                    {r.horas == null ? "—" : Math.abs(r.horas)}
                  </td>
                  <td className={tdClass}>
                    {(!canEdit || canEdit(r)) && (
                      <button
                        title={editLabel}
                        onClick={() => onEdit(r)}
                        className={btnIcon}
                      >
                        ✎
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
