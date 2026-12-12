import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { DataTable } from "../components/DataTable";
import { FileDropzone } from "../components/FileDropzone";
import { ErrorBox, Loading } from "../components/StatusMessage";
import { useActiveDataset } from "../hooks/ActiveDatasetContext";
import { useAsync } from "../hooks/useAsync";
import { errorMessage } from "../services/api";
import { datasetService } from "../services/datasetService";
import { variableLabel, type QualityReport } from "../types";

export function ImportData() {
  const { active, setActive } = useActiveDataset();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quality, setQuality] = useState<QualityReport | null>(null);
  const [refresh, setRefresh] = useState(0);
  const datasets = useAsync(() => datasetService.list(), [refresh]);

  const run = async (action: () => ReturnType<typeof datasetService.upload>) => {
    setBusy(true);
    setError(null);
    try {
      const res = await action();
      setActive({ id: res.dataset.id, name: res.dataset.name });
      setQuality(res.quality);
      setRefresh((n) => n + 1);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>El primer paso hacia un aire más claro</h1>
        <p className="muted">Sube tus mediciones o prueba con los datos de muestra.</p>
      </header>

      <section className="card">
        <FileDropzone disabled={busy} onFile={(f) => run(() => datasetService.upload(f))} />
        <div className="row">
          <button className="btn secondary" disabled={busy} onClick={() => run(() => datasetService.loadSample())}>
            Cargar datos de muestra
          </button>
          {busy && <Loading text="Procesando archivo…" />}
        </div>
        {error && <ErrorBox message={error} />}
      </section>

      {quality && (
        <section className="card">
          <h3>Archivo importado</h3>
          <p>
            {quality.total_rows.toLocaleString("es-CO")} filas · {quality.stations} estaciones ·{" "}
            {quality.duplicates} duplicados
          </p>
          <DataTable
            columns={[
              { key: "variable", label: "Variable" },
              { key: "missing", label: "Faltantes" },
              { key: "outliers", label: "Valores atípicos" },
            ]}
            rows={quality.variables.map((v) => ({
              variable: variableLabel(v.variable),
              missing: `${v.missing_pct}%`,
              outliers: v.outliers,
            }))}
          />
          <button className="btn" onClick={() => navigate("/process")}>Continuar a procesamiento</button>
        </section>
      )}

      <section className="card">
        <h3>Conjuntos importados</h3>
        {datasets.loading && <Loading />}
        {datasets.error && <ErrorBox message={datasets.error} />}
        {datasets.data && datasets.data.length === 0 && <p className="muted">Todavía no has importado datos.</p>}
        {datasets.data?.map((d) => (
          <div className="list-row" key={d.id}>
            <span>
              <strong>{d.name}</strong>
              <span className="muted small"> · {d.rows.toLocaleString("es-CO")} filas</span>
            </span>
            {active?.id === d.id ? (
              <span className="muted small">Activo</span>
            ) : (
              <button className="btn secondary" onClick={() => setActive({ id: d.id, name: d.name })}>Usar</button>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
