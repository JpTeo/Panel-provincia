import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CompanyKey, Session } from '../types';
import {
  loginAdmin as loginAdminRequest,
  requestCompanyCode as requestCompanyCodeRequest,
  verifyCompanyCode as verifyCompanyCodeRequest,
  verifyCompanyToken as verifyCompanyTokenRequest,
} from '../lib/auth';

const STORAGE_KEY = 'provincia_session';

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  requestCompanyCode: (company: CompanyKey, email: string, password: string) => Promise<void>;
  verifyCompanyCode: (company: CompanyKey, email: string, code: string) => Promise<void>;
  loginAdmin: (credentials: { identifier: string; password: string }) => Promise<void>;
  loginWithToken: (company: CompanyKey, jwt: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setSession(JSON.parse(raw));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  function persist(next: Session | null) {
    setSession(next);
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(STORAGE_KEY);
  }

  // Paso 1 del login de empresa: dispara el envío del código por mail. No cambia la sesión.
  async function requestCompanyCode(company: CompanyKey, email: string, password: string) {
    await requestCompanyCodeRequest(company, email, password);
  }

  // Paso 2: valida el código de 6 dígitos y recién ahí abre la sesión.
  async function verifyCompanyCode(company: CompanyKey, email: string, code: string) {
    const { jwt, user } = await verifyCompanyCodeRequest(company, email, code);
    persist({ role: 'cliente', company, jwt, user });
  }

  async function loginAdmin(credentials: { identifier: string; password: string }) {
    await loginAdminRequest(credentials);
    persist({ role: 'admin' });
  }

  async function loginWithToken(company: CompanyKey, jwt: string) {
    const user = await verifyCompanyTokenRequest(company, jwt);
    persist({ role: 'cliente', company, jwt, user });
  }

  function logout() {
    persist(null);
  }

  return (
    <AuthContext.Provider
      value={{ session, loading, requestCompanyCode, verifyCompanyCode, loginAdmin, loginWithToken, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
