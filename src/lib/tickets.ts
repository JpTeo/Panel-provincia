import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { notifyTicketEvent } from './notify';
import type { CompanyKey, HoursConfig, NewTicket, Ticket, TicketAuthor } from '../types';

const ticketsCol = collection(db, 'tickets');
const configDoc = doc(db, 'config', 'hours');

export function subscribeTickets(
  onChange: (tickets: Ticket[]) => void,
  onError: (err: Error) => void,
  company?: CompanyKey,
): () => void {
  const q = company
    ? query(ticketsCol, where('web', '==', company), orderBy('fecha', 'asc'))
    : query(ticketsCol, orderBy('fecha', 'asc'));

  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Ticket);
      onChange(rows);
    },
    onError,
  );
}

// Registra quién cargó el ticket a partir de la sesión de Firebase Auth (claims minteados
// por api/mint-client-token.ts para clientes, o por scripts/set-admin-claim.mjs para el
// admin) — nunca de datos que mande el propio formulario.
async function currentAuthor(): Promise<TicketAuthor> {
  const user = auth.currentUser;
  if (!user) throw new Error('No hay sesión activa.');
  const { claims } = await user.getIdTokenResult();
  const role = claims.role as 'admin' | 'cliente';
  return {
    uid: user.uid,
    role,
    email: (role === 'admin' ? user.email : (claims.email as string | undefined)) ?? user.email ?? '',
    ...(role === 'cliente' ? { company: claims.company as CompanyKey } : {}),
  };
}

export async function createTicket(data: NewTicket): Promise<void> {
  const createdBy = await currentAuthor();
  const ref = await addDoc(ticketsCol, {
    ...data,
    createdAt: Date.now(),
    estado: 'Pendiente',
    horas: null,
    createdBy,
  });
  void notifyTicketEvent(ref.id, 'created');
}

export async function updateTicket(id: string, patch: Partial<Ticket>): Promise<void> {
  await updateDoc(doc(ticketsCol, id), patch);
}

export async function deleteTicket(id: string): Promise<void> {
  await deleteDoc(doc(ticketsCol, id));
}

export function subscribeHoursConfig(
  onChange: (config: HoursConfig) => void,
  onError: (err: Error) => void,
): () => void {
  return onSnapshot(
    configDoc,
    (snap) => {
      onChange(snap.exists() ? (snap.data() as HoursConfig) : { budget: 10 });
    },
    onError,
  );
}

export async function setHoursConfig(config: HoursConfig): Promise<void> {
  await setDoc(configDoc, config);
}
