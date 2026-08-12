import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { COMPANIES, COMPANY_STYLES } from "../config/companies";
import type { CompanyKey } from "../types";
import {
  btnGhost,
  btnPrimary,
  errText,
  fieldInput,
  fieldLabel,
} from "../components/ui";

type View = "select" | "company-credentials" | "company-code" | "admin-login";

export function Login() {
  const {
    session,
    loading,
    requestCompanyCode,
    verifyCompanyCode,
    loginAdmin,
    loginWithToken,
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [view, setView] = useState<View>("select");
  const [company, setCompany] = useState<CompanyKey | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ssoChecking, setSsoChecking] = useState(true);

  // Sesión heredada desde el backoffice de una empresa: /login?empresa=Fondos&token=...
  useEffect(() => {
    const empresaParam = searchParams.get("empresa") as CompanyKey | null;
    const token = searchParams.get("token");
    if (!empresaParam || !token) {
      setSsoChecking(false);
      return;
    }
    // Sacamos el token de la URL/historial apenas lo leemos: si queda en la barra de
    // direcciones puede terminar en el historial del navegador o filtrarse por Referer
    // si esta página llega a cargar algún recurso de terceros.
    window.history.replaceState({}, "", "/login");
    loginWithToken(empresaParam, token)
      .then(() => navigate("/cliente", { replace: true }))
      .catch(() => {
        setErr(
          "No se pudo validar la sesión del backoffice. Iniciá sesión manualmente."
        );
        setSsoChecking(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || ssoChecking) return null;
  if (session?.role === "admin") return <Navigate to="/admin" replace />;
  if (session?.role === "cliente") return <Navigate to="/cliente" replace />;

  function selectCompany(key: CompanyKey) {
    setCompany(key);
    setEmail("");
    setPassword("");
    setCode("");
    setErr("");
    setInfo("");
    setView("company-credentials");
  }

  function goToAdmin() {
    setAdminEmail("");
    setAdminPass("");
    setErr("");
    setInfo("");
    setView("admin-login");
  }

  function backToSelect() {
    setView("select");
    setCompany(null);
    setErr("");
    setInfo("");
  }

  function backToCredentials() {
    setView("company-credentials");
    setCode("");
    setErr("");
    setInfo("");
  }

  async function handleRequestCode(e: FormEvent) {
    e.preventDefault();
    if (!company) return;
    setErr("");
    setSubmitting(true);
    try {
      await requestCompanyCode(company, email, password);
      setInfo(`Te enviamos un código de 6 dígitos a ${email}.`);
      setView("company-code");
    } catch (e) {
      setErr(
        e instanceof Error ? e.message : "No se pudo solicitar el código."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyCode(e: FormEvent) {
    e.preventDefault();
    if (!company) return;
    setErr("");
    setSubmitting(true);
    try {
      await verifyCompanyCode(company, email, code);
      navigate("/cliente", { replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Código inválido.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    if (!company) return;
    setErr("");
    setSubmitting(true);
    try {
      await requestCompanyCode(company, email, password);
      setInfo(`Te reenviamos el código a ${email}.`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "No se pudo reenviar el código.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAdminSubmit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    try {
      await loginAdmin({ email: adminEmail, password: adminPass });
      navigate("/admin", { replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "No se pudo iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  }
  const logos = ["fondos.svg", "bursatil.svg", "psf.svg", "fideicomisos.svg"];
  return (
    <div className="min-h-screen flex flex-col justify-between items-center py-20">
      <div className="flex w-full gap-10 justify-center h-[3rem]">
        {logos.map((item) => (
          <img src={item} key={item} className="objet-cover h-full" />
        ))}
      </div>
      <div className="flex-1 flex items-center justify-center p-5">
        <div className="w-full max-w-[420px]">
          <div className="mb-7 text-center">
            <p className="font-mono text-xl uppercase text-primary font-semibold mb-2">
              Provincia Servicios Financieros
            </p>
            <h1 className="font-manrope font-extrabold text-2xl m-0 text-ink tracking-tight">
              Mantenimiento
            </h1>
          </div>

          <div className="bg-surface border border-line rounded-[10px] shadow-card p-6">
            {view === "select" && (
              <>
                <p className={fieldLabel}>Elegí tu empresa</p>
                <div className="grid grid-cols-2 gap-2.5 mb-5">
                  {COMPANIES.map((c) => {
                    const s = COMPANY_STYLES[c.key];
                    return (
                      <button
                        key={c.key}
                        onClick={() => selectCompany(c.key)}
                        className="flex items-center gap-2 px-3 py-3 rounded-lg border border-line text-left text-[13px] font-semibold text-ink hover:bg-line-soft transition-colors"
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.dot}`}
                        />
                        {c.label.replace("Provincia ", "")}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={goToAdmin}
                  className={`${btnGhost} w-full justify-center`}
                >
                  Ingresar como Teo Coop
                </button>
              </>
            )}

            {view === "company-credentials" && (
              <form onSubmit={handleRequestCode} className="grid gap-3.5">
                <p className={fieldLabel}>{company}</p>
                <div>
                  <label className={fieldLabel}>Email</label>
                  <input
                    type="email"
                    autoFocus
                    className={fieldInput}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={fieldLabel}>Contraseña</label>
                  <input
                    type="password"
                    className={fieldInput}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {err && <p className={errText}>{err}</p>}
                <div className="flex gap-2 mt-1.5">
                  <button
                    type="button"
                    className={btnGhost}
                    onClick={backToSelect}
                  >
                    Volver
                  </button>
                  <button
                    type="submit"
                    className={`${btnPrimary} flex-1 justify-center`}
                    disabled={submitting}
                  >
                    {submitting ? "Enviando código…" : "Continuar"}
                  </button>
                </div>
              </form>
            )}

            {view === "company-code" && (
              <form onSubmit={handleVerifyCode} className="grid gap-3.5">
                <p className={fieldLabel}>{company}</p>
                {info && <p className="text-ink-soft text-[13.5px]">{info}</p>}
                <div>
                  <label className={fieldLabel}>Código de verificación</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoFocus
                    placeholder="000000"
                    className={`${fieldInput} tracking-[0.3em] text-center font-mono`}
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    required
                  />
                  <p className="text-[11.5px] text-ink-faint mt-1">
                    Vence a los 10 minutos. Máximo 5 intentos.
                  </p>
                </div>
                {err && <p className={errText}>{err}</p>}
                <div className="flex gap-2 mt-1.5">
                  <button
                    type="button"
                    className={btnGhost}
                    onClick={backToCredentials}
                  >
                    Volver
                  </button>
                  <button
                    type="submit"
                    className={`${btnPrimary} flex-1 justify-center`}
                    disabled={submitting}
                  >
                    {submitting ? "Verificando…" : "Ingresar"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={submitting}
                  className="text-[12.5px] text-primary font-semibold text-center hover:underline"
                >
                  Reenviar código
                </button>
              </form>
            )}

            {view === "admin-login" && (
              <form onSubmit={handleAdminSubmit} className="grid gap-3.5">
                <p className={fieldLabel}>Teo Coop · Acceso interno</p>
                <div>
                  <label className={fieldLabel}>Email</label>
                  <input
                    type="email"
                    autoFocus
                    className={fieldInput}
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={fieldLabel}>Contraseña</label>
                  <input
                    type="password"
                    className={fieldInput}
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    required
                  />
                </div>
                {err && <p className={errText}>{err}</p>}
                <div className="flex gap-2 mt-1.5">
                  <button
                    type="button"
                    className={btnGhost}
                    onClick={backToSelect}
                  >
                    Volver
                  </button>
                  <button
                    type="submit"
                    className={`${btnPrimary} flex-1 justify-center`}
                    disabled={submitting}
                  >
                    {submitting ? "Ingresando…" : "Ingresar"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
      <a
        href="https://teo.coop.ar/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Teo Coop"
        className="underline"
      >
        <img src="logoTeo.png" width={100} />
      </a>
    </div>
  );
}
