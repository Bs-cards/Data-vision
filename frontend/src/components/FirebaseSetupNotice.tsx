export function FirebaseSetupNotice() {
  return (
    <div className="setup-notice">
      <div className="card">
        <h2>Falta configurar Firebase</h2>
        <p>
          Copia <code>frontend/.env.example</code> a <code>frontend/.env</code> y completa las variables{" "}
          <code>VITE_FIREBASE_*</code> con los datos de tu app web (Firebase Console → Configuración del proyecto →
          Tus apps). Luego reinicia <code>npm run dev</code>.
        </p>
      </div>
    </div>
  );
}
