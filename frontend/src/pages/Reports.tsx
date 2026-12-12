import { AirStateBadge } from "../components/AirStateBadge";
import { DataTable } from "../components/DataTable";
import { ErrorBox, Loading, NeedDataset } from "../components/StatusMessage";
import { useActiveDataset } from "../hooks/ActiveDatasetContext";
import { useAsync } from "../hooks/useAsync";
import { analysisService } from "../services/analysisService";
import { variableLabel, variableUnit, type Summary } from "../types";

function downloadCsv(summary: Summary, name: string) {
  const header = "variable,unidad,promedio,minimo,maximo,desviacion,registros";
  const lines = summary.variables.map((v) =>
    [variableLabel(v.variable), variableUnit(v.variable), v.mean ?? "", v.min ?? "", v.max ?? "", v.std ?? "", v.count].join(","),
  );
  const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `informe-${name.replace(/\.[^.]+$/, "")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function Reports() {
  const { active, clean } = useActiveDataset();
  if (!active) return <NeedDataset />;
  return <Content id={active.id} name={active.name} clean={clean} />;
}

function Content({ id, name, clean }: { id: string; name: string; clean: boolean }) {
  const summary = useAsync(() => analysisService.summary(id, clean), [id, clean]);

  if (summary.loading) return <Loading />;
  if (summary.error || !summary.data) return <ErrorBox message={summary.error ?? "Sin datos"} />;
  const s = summary.data;

  return (
    <>
      <header className="page-head">
        <h1>Del hallazgo a la acción</h1>
        <p className="muted">Resume los resultados y llévatelos en un archivo.</p>
      </header>

      <section className="card">
        <h3>Calidad del aire en Barranquilla</h3>
        <p>
          PM2.5 promedio: <strong>{s.pm25_mean ?? "—"} µg/m³</strong> · <AirStateBadge state={s.air_state} /> · Mayor
          concentración en <strong>{s.worst_station ?? "—"}</strong>
        </p>
        <DataTable
          columns={[
            { key: "variable", label: "Variable" },
            { key: "mean", label: "Promedio" },
            { key: "min", label: "Mínimo" },
            { key: "max", label: "Máximo" },
            { key: "std", label: "Desv." },
            { key: "count", label: "Registros" },
          ]}
          rows={s.variables.map((v) => ({
            variable: `${variableLabel(v.variable)} (${variableUnit(v.variable)})`,
            mean: v.mean, min: v.min, max: v.max, std: v.std, count: v.count,
          }))}
        />
        <div className="row">
          <button className="btn" onClick={() => downloadCsv(s, name)}>Exportar CSV</button>
          <button className="btn secondary" onClick={() => window.print()}>Imprimir / guardar PDF</button>
        </div>
      </section>
    </>
  );
}
