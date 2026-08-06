import type { VercelRequest, VercelResponse } from '@vercel/node';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Valida el JWT de Strapi de una empresa y lo cambia por un custom token de Firebase.
// Vive acá (no en el frontend) porque mintear un custom token necesita el Admin SDK
// (service account), que nunca puede estar en el navegador — ver plan del 2026-08-05.

type CompanyKey = 'Fondos' | 'Bursátil' | 'Servicios Financieros' | 'Fideicomisos';

const COMPANY_API_URLS: Record<CompanyKey, string | undefined> = {
  Fondos: process.env.API_URL_FONDOS,
  Bursátil: process.env.API_URL_BURSATIL,
  'Servicios Financieros': process.env.API_URL_SERVICIOS,
  Fideicomisos: process.env.API_URL_FIDEICOMISOS,
};

function firebaseApp() {
  const existing = getApps();
  if (existing.length) return existing[0];
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // En las env vars de Vercel el \n queda literal (texto), hay que restaurarlo.
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { company, jwt } = (req.body ?? {}) as { company?: string; jwt?: string };
  const apiUrl = company ? COMPANY_API_URLS[company as CompanyKey] : undefined;
  if (!apiUrl || typeof jwt !== 'string' || !jwt) {
    res.status(400).json({ error: 'Empresa inválida o falta el token.' });
    return;
  }

  let strapiRes: Response;
  try {
    strapiRes = await fetch(`${apiUrl}/api/users/me`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
  } catch {
    res.status(502).json({ error: 'No se pudo contactar al servidor.' });
    return;
  }
  if (!strapiRes.ok) {
    res.status(401).json({ error: 'Sesión inválida o expirada.' });
    return;
  }
  const user = await strapiRes.json();

  const uid = `strapi:${company}:${user.id}`;
  const claims = { role: 'cliente', company, email: user.email };
  const auth = getAuth(firebaseApp());

  // setCustomUserClaims necesita que el usuario ya exista en Firebase Auth — en el primer
  // login de cada persona (uid recién inventado acá) todavía no existe, se crea recién
  // cuando el navegador canjea el custom token por primera vez. Lo creamos nosotros antes
  // para no depender de ese orden.
  try {
    await auth.createUser({ uid });
  } catch (e) {
    if ((e as { code?: string }).code !== 'auth/uid-already-exists') throw e;
  }

  // setCustomUserClaims persiste el claim en el registro del usuario: sin esto, cada vez
  // que el SDK del navegador renueva el ID token en segundo plano (silenciosamente, cada
  // ~1h o al recargar), el token nuevo pierde role/company y Firestore deja de reconocer
  // al cliente — los "developer claims" de createCustomToken solo viven en ese token puntual.
  await auth.setCustomUserClaims(uid, claims);
  const token = await auth.createCustomToken(uid, claims);

  res.status(200).json({ token });
}
