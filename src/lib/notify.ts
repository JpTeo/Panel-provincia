import { auth } from './firebase';

// Avisa por mail que se creó un ticket o que le cambiaron el estado (ver api/notify-ticket.ts).
// Se llama después de que el escritura a Firestore ya se confirmó — si el mail falla, no
// tiene que romper el flujo de creación/actualización del ticket, solo se loguea.
export async function notifyTicketEvent(ticketId: string, event: 'created' | 'status_changed'): Promise<void> {
  try {
    const idToken = await auth.currentUser?.getIdToken();
    if (!idToken) return;
    await fetch('/api/notify-ticket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify({ ticketId, event }),
    });
  } catch (e) {
    console.error('No se pudo enviar el mail de aviso.', e);
  }
}
