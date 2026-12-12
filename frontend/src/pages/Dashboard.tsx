import { AirStateBadge } from "../components/AirStateBadge";
import { ErrorBox, Loading, NeedDataset } from "../components/StatusMessage";
import { StationBars } from "../components/StationBars";
import { StatCard } from "../components/StatCard";
import { TimeSeriesChart } from "../components/TimeSeriesChart";
import { useActiveDataset } from "../hooks/ActiveDatasetContext";
import { useAsync } from "../hooks/useAsync";
import { analysisService } from "../services/analysisService";

export function Dashboard() {
  const { active, clean } = useActiveDataset();
  if (!active) return <NeedDataset />;
  return <DashboardContent id={active.id} clean={clean} />;
}

function DashboardContent({ id, clean }: { id: string; clean: boolean }) {
  const summary = useAsync(() => analysisService.summary(id, clean), [id, clean]);
  const series = useAsync(() => analysisService.timeseries(id, "pm25", clean, undefined, "D"), [id, clean]);
  const stations = useAsync(() => analysisService.byStation(id, "pm25", clean), [id, clean]);

  if (summary.loading) return <Loading />;
  if (summary.error || !summary.data) return <ErrorBox message={summary.error ?? "Sin datos"} />;
  const s = summary.data;

  return (
    <>
      <header className="page-head">
        <h1>El aire de Barranquilla, en perspectiva</h1>
        <p className="muted">Resumen de {s.rows.toLocaleString("es-CO")} mediciones en {s.stations} estaciones.</p>
      </header>

      <section className="grid-4">
        <StatCard label="PM2.5 promedio" value={s.pm25_mean !== null ? `${s.pm25_mean} µg/m³` : "—"} />
        <StatCard label="Estado del aire" value={<AirStateBadge state={s.air_state} />} />
        <StatCard label="Mayor PM2.5" value={s.worst_station ?? "—"} hint="Estación más afectada" />
        <StatCard label="Estaciones" value={s.stations} />
      </section>

      <section className="grid-2">
        <div className="card">
          <h3>Tendencia de PM2.5 (promedio diario)</h3>
          {series.data ? <TimeSeriesChart data={series.data} unit="µg/m³" /> : <Loading />}
        </div>
        <div className="card">
          <h3>Tu red de estaciones</h3>
          {stations.data ? <StationBars data={stations.data} unit="µg/m³" /> : <Loading />}
        </div>
      </section>
    </>
  );
}
