import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { firebaseApp } from "./_lib/firebase-admin.js";
import { sendMail } from "./_lib/mailer.js";

// Manda el mail de aviso después de crear un ticket o de que el admin le cambie el
// estado/horas. Vive en /api porque necesita el Admin SDK (para traer el ticket real de
// Firestore, sin confiar en lo que mande el navegador) y las credenciales de Gmail, que
// nunca pueden estar en el bundle del cliente.

type Event = "created" | "status_changed";

const PANEL_URL = "https://mantenimiento-provincia.vercel.app";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const authHeader = req.headers.authorization;
  const idToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;
  if (!idToken) {
    res.status(401).json({ error: "Falta autenticación." });
    return;
  }

  try {
    await getAuth(firebaseApp()).verifyIdToken(idToken);
  } catch {
    res.status(401).json({ error: "Sesión inválida o expirada." });
    return;
  }

  const { ticketId, event } = (req.body ?? {}) as {
    ticketId?: string;
    event?: Event;
  };
  if (!ticketId || (event !== "created" && event !== "status_changed")) {
    res.status(400).json({ error: "Falta ticketId o event inválido." });
    return;
  }

  const snap = await getFirestore(firebaseApp())
    .collection("tickets")
    .doc(ticketId)
    .get();
  if (!snap.exists) {
    res.status(404).json({ error: "Ticket no encontrado." });
    return;
  }
  const ticket = snap.data() as {
    web: string;
    fecha: string;
    seccion: string;
    correccion: string;
    comentarios: string;
    estado: string;
    horas: number | null;
    createdBy?: { email?: string };
  };

  const ownerEmail = process.env.NOTIFY_EMAIL_OWNER;
  const managerEmail = process.env.NOTIFY_EMAIL_MANAGER;
  const creatorEmail = ticket.createdBy?.email;

  const to =
    event === "created"
      ? [ownerEmail, managerEmail, creatorEmail]
      : [managerEmail, creatorEmail];
  const uniqueTo = [...new Set(to.filter((e): e is string => !!e))];
  if (uniqueTo.length === 0) {
    res
      .status(200)
      .json({ sent: false, reason: "Sin destinatarios configurados." });
    return;
  }

  const subject =
    event === "created"
      ? `Nuevo ticket · ${ticket.web}`
      : `Actualización de ticket · ${ticket.web} · ${ticket.estado}`;

  const text = [
    event === "created" ? "Nuevo ticket creado" : "Ticket actualizado",
    "",
    `Empresa: Provincia ${ticket.web}`,
    `Fecha: ${ticket.fecha}`,
    `Sección: ${ticket.seccion}`,
    `Corrección: ${ticket.correccion}`,
    `Comentarios: ${ticket.comentarios || "—"}`,
    ...(event === "status_changed"
      ? [
          `Estado: ${ticket.estado}`,
          `Horas: ${ticket.horas == null ? "—" : Math.abs(ticket.horas)}`,
        ]
      : []),
    `Cargado por: ${creatorEmail ?? "—"}`,
    "",
    `Ver en el panel: ${PANEL_URL}`,
  ].join("\n");

  try {
    await sendMail({ to: uniqueTo, subject, text });
  } catch (e) {
    console.error("notify-ticket: fallo al enviar mail", e);
    res.status(502).json({ error: "No se pudo enviar el mail." });
    return;
  }

  res.status(200).json({ sent: true });
}
