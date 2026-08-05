import type { CompanyKey } from "../types";

export interface CompanyConfig {
  key: CompanyKey;
  label: string;
  slug: "fondos" | "bursatil" | "servicios" | "fideicomisos";
  /** URL base del Strapi de esta empresa (ej: https://api-fondos.grupoprovincia.com). Bursátil y Fondos
   *  comparten un mismo backend, así que van a tener el mismo valor acá — es intencional. */
  apiUrl: string;
  /** Prefijo de las rutas de login de 2 factores en ese Strapi.
   *  Bursátil/Fondos: '/api/login/bursatil' | '/api/login/fondos' (backend compartido, un path por panel).
   *  Servicios Financieros/Fideicomisos: '/api/login' (backend propio, sin selector de panel). */
  loginPath: string;
  /** Token fijo que ese Strapi exige como Authorization: Bearer <token> en /request-code y /verify-code
   *  (ver API_TOKEN_LOGIN_* en el .env de cada Strapi). Se lee de una env var VITE_* — ver .env.example. */
  apiToken: string;
  /** URL del backoffice Strapi de esta empresa, para el botón de acceso con sesión heredada. */
  backofficeUrl: string;
}

export const COMPANIES: CompanyConfig[] = [
  {
    key: "Fondos",
    label: "Provincia Fondos",
    slug: "fondos",
    apiUrl: "https://provincia-prod-api.teocoop.site",
    loginPath: "/api/login/fondos",
    apiToken:
      "0fdba91b60d67e2f19f3bec0b5bf89d1fbd50d60b67581c7118a468beaf98c64c4a0badb469cd6a0cd9e73800c35f6a2707637b9c5733b66a2a3a0ac4f5bff48b4744bf18a1e5aa4dca26ece35ce50fefbc449344188429e049726a5a12c202e5d02dacc2090614dff657dc2dd8b4be8f490310f4a226b3c4fd3469ffdaed8a2",
    backofficeUrl: import.meta.env.VITE_BACKOFFICE_URL_FONDOS ?? "",
  },
  {
    key: "Bursátil",
    label: "Provincia Bursátil",
    slug: "bursatil",
    apiUrl: import.meta.env.VITE_API_URL_BURSATIL ?? "",
    loginPath: "/api/login/bursatil",
    apiToken: import.meta.env.VITE_API_TOKEN_BURSATIL ?? "",
    backofficeUrl: import.meta.env.VITE_BACKOFFICE_URL_BURSATIL ?? "",
  },
  {
    key: "Servicios Financieros",
    label: "Provincia Servicios Financieros",
    slug: "servicios",
    apiUrl: import.meta.env.VITE_API_URL_SERVICIOS ?? "",
    loginPath: "/api/login",
    apiToken: import.meta.env.VITE_API_TOKEN_SERVICIOS ?? "",
    backofficeUrl: import.meta.env.VITE_BACKOFFICE_URL_SERVICIOS ?? "",
  },
  {
    key: "Fideicomisos",
    label: "Provincia Fideicomisos",
    slug: "fideicomisos",
    apiUrl: import.meta.env.VITE_API_URL_FIDEICOMISOS ?? "",
    loginPath: "/api/login",
    apiToken: import.meta.env.VITE_API_TOKEN_FIDEICOMISOS ?? "",
    backofficeUrl: import.meta.env.VITE_BACKOFFICE_URL_FIDEICOMISOS ?? "",
  },
];

export const COMPANY_KEYS: CompanyKey[] = COMPANIES.map((c) => c.key);

export function getCompanyConfig(key: CompanyKey): CompanyConfig {
  const c = COMPANIES.find((c) => c.key === key);
  if (!c) throw new Error(`Empresa desconocida: ${key}`);
  return c;
}

// Clases Tailwind literales (no se construyen dinámicamente para que el scanner de Tailwind las detecte).
export const COMPANY_STYLES: Record<
  CompanyKey,
  { bg: string; text: string; softBg: string; dot: string }
> = {
  Fondos: {
    bg: "bg-fondos",
    text: "text-fondos",
    softBg: "bg-fondos-soft",
    dot: "bg-fondos",
  },
  Bursátil: {
    bg: "bg-bursatil",
    text: "text-bursatil",
    softBg: "bg-bursatil-soft",
    dot: "bg-bursatil",
  },
  "Servicios Financieros": {
    bg: "bg-servicios",
    text: "text-servicios",
    softBg: "bg-servicios-soft",
    dot: "bg-servicios",
  },
  Fideicomisos: {
    bg: "bg-fideicomisos",
    text: "text-fideicomisos",
    softBg: "bg-fideicomisos-soft",
    dot: "bg-fideicomisos",
  },
};

export const ESTADO_STYLES = {
  Pendiente: {
    bg: "bg-pendiente",
    text: "text-pendiente",
    softBg: "bg-pendiente-soft",
    dot: "bg-pendiente",
  },
  "En proceso": {
    bg: "bg-proceso",
    text: "text-proceso",
    softBg: "bg-proceso-soft",
    dot: "bg-proceso",
  },
  Hecho: {
    bg: "bg-hecho",
    text: "text-hecho",
    softBg: "bg-hecho-soft",
    dot: "bg-hecho",
  },
} as const;
