import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithCustomToken, signOut } from 'firebase/auth';
import type { CompanyKey, Session } from '../types';
import { auth } from '../lib/firebase';
import {
  loginAdmin as loginAdminRequest,
  mintClientToken,
  requestCompanyCode as requestCompanyCodeRequest,
  verifyCompanyCode as verifyCompanyCodeRequest,
  verifyCompanyToken as verifyCompanyTokenRequest,
} from '../lib/auth';

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  requestCompanyCode: (company: CompanyKey, email: string, password: string) => Promise<void>;
  verifyCompanyCode: (company: CompanyKey, email: string, code: string) => Promise<void>;
  loginAdmin: (credentials: { email: string; password: string }) => Promise<void>;
  loginWithToken: (company: CompanyKey, jwt: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Fuente de verdad = sesión real de Firebase Auth. El rol y la empresa salen de los
  // custom claims del token (asignados por api/mint-client-token.ts para clientes, y por
  // scripts/set-admin-claim.mjs para el admin) — no hay estado propio que sincronizar.
  useEffect(() => {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setSession(null);
        setLoading(false);
        return;
      }
      const { claims } = await fbUser.getIdTokenResult();
      if (claims.role === 'admin') {
        setSession({ role: 'admin' });
      } else if (claims.role === 'cliente' && typeof claims.company === 'string') {
        setSession({ role: 'cliente', company: claims.company as CompanyKey });
      } else {
        // Cuenta de Firebase sin claim válido (ej: admin recién creado al que todavía no
        // se le corrió scripts/set-admin-claim.mjs) — no le damos sesión de la app.
        setSession(null);
      }
      setLoading(false);
    });
  }, []);

  // Paso 1 del login de 2 factores: dispara el envío del código por mail. No cambia la sesión.
  async function requestCompanyCode(company: CompanyKey, email: string, password: string) {
    await requestCompanyCodeRequest(company, email, password);
  }

  // Paso 2: valida el código de 6 dígitos, cambia el JWT de Strapi por un custom token de
  // Firebase y hace el login real. El listener de arriba arma la sesión solo.
  async function verifyCompanyCode(company: CompanyKey, email: string, code: string) {
    const { jwt } = await verifyCompanyCodeRequest(company, email, code);
    const token = await mintClientToken(company, jwt);
    await signInWithCustomToken(auth, token);
  }

  async function loginAdmin(credentials: { email: string; password: string }) {
    await loginAdminRequest(credentials);
  }

  // Sesión heredada desde el backoffice: valida el JWT contra Strapi y sigue el mismo
  // camino que el login por código (mint + signIn con custom token).
  async function loginWithToken(company: CompanyKey, jwt: string) {
    await verifyCompanyTokenRequest(company, jwt);
    const token = await mintClientToken(company, jwt);
    await signInWithCustomToken(auth, token);
  }

  function logout() {
    signOut(auth);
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
