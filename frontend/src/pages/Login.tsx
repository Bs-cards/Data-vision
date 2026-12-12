import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";

import logo from "../assets/logo.svg";
import { useAuth } from "../hooks/AuthContext";
import { authErrorMessage, authService } from "../services/authService";

export function Login() {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!loading && user) return <Navigate to="/" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === "login") await authService.login(email, password);
      else await authService.register(email, password);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await authService.loginWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      // Cerrar la ventana a propósito no es un error que mostrar.
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setError(authErrorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!email) return setError("Escribe tu correo para enviarte el enlace.");
    setError(null);
    try {
      await authService.resetPassword(email);
      setInfo("Te enviamos un correo para restablecer tu contraseña.");
    } catch (err) {
      setError(authErrorMessage(err));
    }
  };

  return (
    <div className="login">
      <aside className="login-hero">
        <div className="brand">
          <img src={logo} alt="" width={28} height={28} />
          <span>DataVision Air</span>
        </div>
        <div>
          <h1>Convierte datos del aire en decisiones.</h1>
          <p>Una mirada más clara a la calidad del aire. Importa, comprende y anticipa lo que respira tu ciudad.</p>
        </div>
        <span className="small">Diseñado para un futuro que se respira mejor.</span>
      </aside>

      <main className="login-form">
        <form onSubmit={submit}>
          <h2>{mode === "login" ? "Bienvenido de nuevo" : "Crea tu cuenta"}</h2>
          <p className="muted">
            {mode === "login" ? "Ingresa para explorar la calidad del aire." : "Regístrate para empezar a analizar."}
          </p>

          <label>
            Correo electrónico
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <div className="status status-error">{error}</div>}
          {info && <div className="status">{info}</div>}

          <button className="btn full" type="submit" disabled={busy}>
            {busy ? "Un momento…" : mode === "login" ? "Entrar a la plataforma" : "Crear cuenta"}
          </button>

          <div className="divider"><span>o</span></div>

          <button type="button" className="btn-google" onClick={google} disabled={busy}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/>
              <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/>
              <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/>
            </svg>
            Continuar con Google
          </button>

          <div className="login-links">
            {mode === "login" && (
              <button type="button" className="link" onClick={reset}>¿Olvidaste tu contraseña?</button>
            )}
            <button
              type="button"
              className="link"
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(null); setInfo(null); }}
            >
              {mode === "login" ? "¿No tienes una cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
