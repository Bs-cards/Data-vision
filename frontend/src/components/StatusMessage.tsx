import { Link } from "react-router-dom";

export function Loading({ text = "Cargando…" }: { text?: string }) {
  return <div className="status">{text}</div>;
}

export function ErrorBox({ message }: { message: string }) {
  return <div className="status status-error">{message}</div>;
}

export function NeedDataset() {
  return (
    <div className="card center">
      <h2>Aún no hay datos</h2>
      <p className="muted">Importa un archivo CSV o carga los datos de muestra para empezar.</p>
      <Link className="btn" to="/import">Importar datos</Link>
    </div>
  );
}
