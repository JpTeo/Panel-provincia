export type CompanyKey =
  | "Fondos"
  | "Bursátil"
  | "Servicios Financieros"
  | "Fideicomisos";

export type Estado = "Pendiente" | "En proceso" | "Hecho";

export interface TicketAuthor {
  uid: string;
  role: "admin" | "cliente";
  email: string;
  company?: CompanyKey; // solo si role === 'cliente'
}

export interface Ticket {
  id: string;
  createdAt: number;
  fecha: string; // YYYY-MM-DD
  web: CompanyKey;
  seccion: string;
  correccion: string;
  img: string | null; // data URL (resized) por ahora; se puede migrar a Storage URL
  comentarios: string;
  estado: Estado;
  horas: number | null; // horas consumidas (positivo), null = sin resolver
  createdBy: TicketAuthor;
}

export type NewTicket = Omit<
  Ticket,
  "id" | "createdAt" | "estado" | "horas" | "createdBy"
>;

export interface HoursConfig {
  budget: number;
}

export interface CompanyUser {
  id: number;
  username: string;
  email: string;
  role: { id: number; name: string };
  // Solo lo usan los usuarios del backend compartido Bursátil/Fondos.
  panelAccess?: "bursatil" | "fondos" | "both";
}

export interface AdminSession {
  role: "admin";
}

export interface ClientSession {
  role: "cliente";
  company: CompanyKey;
}

export type Session = AdminSession | ClientSession;
