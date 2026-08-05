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
import { db } from './firebase';
import type { CompanyKey, HoursConfig, NewTicket, Ticket } from '../types';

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

export async function createTicket(data: NewTicket): Promise<void> {
  await addDoc(ticketsCol, {
    ...data,
    createdAt: Date.now(),
    estado: 'Pendiente',
    horas: null,
  });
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
