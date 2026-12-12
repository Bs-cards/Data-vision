import { DataTable } from "../components/DataTable";
import { ErrorBox, Loading, NeedDataset } from "../components/StatusMessage";
import { useActiveDataset } from "../hooks/ActiveDatasetContext";
import { useAsync } from "../hooks/useAsync";
import { datasetService } from "../services/datasetService";
import { variableLabel } from "../types";

export function ProcessData() {
  const { active, clean, setClean } = useActiveDataset();
  if (!active) return <NeedDataset />;
  return <Content id={active.id} clean={clean} setClean={setClean} />;
}

function Content({ id, clean, setClean }: { id: string; clean: boolean; setClean: (v: boolean) => void }) {
  const quality = useAsync(() => datasetService.quality(id), [id]);
  const preview = useAsync(() => datasetService.preview(id, 15), [id]);

  return (
    <>
      <header className="page-head">
        <h1>Datos confiables. Decisiones mejores.</h1>
        <p className="muted">Revisa la calidad de tus datos y decide si se limpian antes de analizarlos.</p>
      </header>

      <section className="card">
        <h3>Calidad por variable</h3>
        {quality.loading && <Loading />}
        {quality.error && <ErrorBox message={quality.error} />}
        {quality.data && (
          <>
            <p className="muted">
              {quality.data.total_rows.toLocaleString("es-CO")} filas · {quality.data.duplicates} duplicados
            </p>
            <DataTable
              columns={[
                { key: "variable", label: "Variable" },
                { key: "missing", label: "Faltantes" },
                { key: "outliers", label: "Atípicos" },
              ]}
              rows={quality.data.variables.map((v) => ({
                variable: variableLabel(v.variable),
                missing: `${v.missing_pct}%`,
                outliers: v.outliers,
              }))}
            />
          </>
        )}
      </section>

      <section className="card">
        <h3>Configura la limpieza</h3>
        <label className="check">
          <input type="checkbox" checked={clean} onChange={(e) => setClean(e.target.checked)} />
          <span>
            Aplicar limpieza automática
            <span className="muted small">
              {" "}— elimina duplicados, descarta valores atípicos (3×IQR, negativos, humedad fuera de 0–100) e
              interpola huecos de hasta 6 horas.
            </span>
          </span>
        </label>
      </section>

      <section className="card">
        <h3>Vista previa de los datos</h3>
        {preview.loading && <Loading />}
        {preview.error && <ErrorBox message={preview.error} />}
        {preview.data && (
          <DataTable
            columns={[
              { key: "station", label: "Estación" },
              { key: "timestamp", label: "Fecha" },
              { key: "pm25", label: "PM2.5" },
              { key: "pm10", label: "PM10" },
              { key: "o3", label: "O₃" },
              { key: "no2", label: "NO₂" },
              { key: "temperature", label: "Temp." },
              { key: "humidity", label: "Humedad" },
            ]}
            rows={preview.data}
          />
        )}
      </section>
    </>
  );
}
