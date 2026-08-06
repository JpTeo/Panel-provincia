import { signInWithEmailAndPassword } from 'firebase/auth';
import type { CompanyKey, CompanyUser } from '../types';
import { getCompanyConfig } from '../config/companies';
import { auth } from './firebase';

export interface CompanyLoginResult {
  jwt: string;
  user: CompanyUser;
}

async function strapiLoginFetch(company: CompanyKey, step: 'request-code' | 'verify-code', body: unknown) {
  const cfg = getCompanyConfig(company);
  if (!cfg.apiUrl || !cfg.apiToken) {
    throw new Error(`Falta configurar la API de ${company} (apiUrl / apiToken en src/config/companies.ts o .env.local).`);
  }

  let res: Response;
  try {
    res = await fetch(`${cfg.apiUrl}${cfg.loginPath}/${step}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiToken}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('No se pudo contactar al servidor. Revisá tu conexión.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || data?.message || 'No se pudo completar la operación.');
  }
  return data;
}

// Paso 1 del login de 2 factores: valida email + contraseña contra el Strapi de `company`
// y dispara el envío del código de 6 dígitos por mail (ver bursatil-login.ts en el backend).
export async function requestCompanyCode(company: CompanyKey, email: string, password: string): Promise<void> {
  await strapiLoginFetch(company, 'request-code', { email, password });
}

// Paso 2: valida el código de 6 dígitos recibido por mail (10 min de validez, 5 intentos) y devuelve el JWT.
export async function verifyCompanyCode(company: CompanyKey, email: string, code: string): Promise<CompanyLoginResult> {
  return strapiLoginFetch(company, 'verify-code', { email, code }) as Promise<CompanyLoginResult>;
}

// Sesión heredada desde el backoffice de `company`: valida un JWT ya emitido por esa Strapi
// (el botón del backoffice redirige acá con ?empresa=...&token=<jwt>).
export async function verifyCompanyToken(company: CompanyKey, jwt: string): Promise<CompanyUser> {
  const cfg = getCompanyConfig(company);
  if (!cfg.apiUrl) throw new Error(`Falta configurar la API de ${company}.`);

  let res: Response;
  try {
    res = await fetch(`${cfg.apiUrl}/api/users/me`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
  } catch {
    throw new Error('No se pudo contactar al servidor. Revisá tu conexión.');
  }
  if (!res.ok) throw new Error('Sesión inválida o expirada.');
  return res.json();
}

// ---- Admin (Grupo Provincia) ----
// Login real de Firebase Auth (Email/Password). El usuario admin se crea a mano en la
// consola de Firebase y se le asigna el custom claim `role: admin` una sola vez con
// scripts/set-admin-claim.mjs — ver AuthContext para el chequeo de ese claim.
export async function loginAdmin(credentials: { email: string; password: string }): Promise<void> {
  try {
    await signInWithEmailAndPassword(auth, credentials.email, credentials.password);
  } catch {
    throw new Error('Email o contraseña incorrectos.');
  }
}

// ---- Cliente: cambia el JWT de Strapi por un custom token de Firebase ----
// El minteo necesita el Admin SDK (service account), así que vive en una función
// serverless (api/mint-client-token.ts), no acá.
export async function mintClientToken(company: CompanyKey, strapiJwt: string): Promise<string> {
  const res = await fetch('/api/mint-client-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company, jwt: strapiJwt }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'No se pudo iniciar sesión.');
  }
  return data.token as string;
}
