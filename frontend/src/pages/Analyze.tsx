import { useState } from "react";

import { ForecastChart } from "../components/ForecastChart";
import { HourlyChart } from "../components/HourlyChart";
import { ErrorBox, Loading, NeedDataset } from "../components/StatusMessage";
import { TimeSeriesChart } from "../components/TimeSeriesChart";
import { useActiveDataset } from "../hooks/ActiveDatasetContext";
import { useAsync } from "../hooks/useAsync";
import { errorMessage } from "../services/api";
import { analysisService } from "../services/analysisService";
import { VARIABLES, variableLabel, variableUnit, type ForecastResponse, type Variable } from "../types";

export function Analyze() {
  const { active, clean } = useActiveDataset();
  if (!active) return <NeedDataset />;
  return <Content id={active.id} clean={clean} />;
}

function Content({ id, clean }: { id: string; clean: boolean }) {
  const [variable, setVariable] = useState<Variable>("pm25");
  const [station, setStation] = useState<string>("");
  const [freq, setFreq] = useState<"h" | "D">("D");
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [forecasting, setForecasting] = useState(false);
  const [forecastError, setForecastError] = useState<string | null>(null);

  const unit = variableUnit(variable);
  const st = station || undefined;
  const stations = useAsync(() => analysisService.byStation(id, "pm25", clean), [id, clean]);
  const series = useAsync(() => analysisService.timeseries(id, variable, clean, st, freq), [id, variable, st, freq, clean]);
  const hourly = useAsync(() => analysisService.hourly(id, variable, clean, st), [id, variable, st, clean]);
  const corr = useAsync(() => analysisService.correlations(id, clean), [id, clean]);

  const runForecast = async () => {
    setForecasting(true);
    setForecastError(null);
    try {
      setForecast(await analysisService.forecast(id, variable, st, 72));
    } catch (e) {
      setForecast(null);
      setForecastError(errorMessage(e));
    } finally {
      setForecasting(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>Encuentra la historia detrás del aire</h1>
        <p className="muted">Explora la evolución, los patrones por hora y las relaciones entre variables.</p>
      </header>

      <section className="card filters">
        <label>
          Variable
          <select value={variable} onChange={(e) => { setVariable(e.target.value as Variable); setForecast(null); }}>
            {VARIABLES.map((v) => <option key={v.key} value={v.key}>{v.label}</option>)}
          </select>
        </label>
        <label>
          Estación
          <select value={station} onChange={(e) => { setStation(e.target.value); setForecast(null); }}>
            <option value="">Todas</option>
            {stations.data?.map((s) => <option key={s.station} value={s.station}>{s.station}</option>)}
          </select>
        </label>
        <label>
          Resolución
          <select value={freq} onChange={(e) => setFreq(e.target.value as "h" | "D")}>
            <option value="D">Diaria</option>
            <option value="h">Por hora</option>
          </select>
        </label>
      </section>

      <section className="grid-2">
        <div className="card">
          <h3>Evolución de {variableLabel(variable)}</h3>
          {series.loading && <Loading />}
          {series.error && <ErrorBox message={series.error} />}
          {series.data && <TimeSeriesChart data={series.data} unit={unit} />}
        </div>
        <div className="card">
          <h3>El ritmo de la ciudad (promedio por hora)</h3>
          {hourly.loading && <Loading />}
          {hourly.error && <ErrorBox message={hourly.error} />}
          {hourly.data && <HourlyChart data={hourly.data} unit={unit} />}
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h3>Relaciones entre variables</h3>
          {corr.loading && <Loading />}
          {corr.error && <ErrorBox message={corr.error} />}
          {corr.data?.slice(0, 8).map((c) => (
            <div className="list-row" key={`${c.x}-${c.y}`}>
              <span>{variableLabel(c.x)} ↔ {variableLabel(c.y)}</span>
              <strong style={{ color: c.value >= 0 ? "#1b7f9e" : "#d64545" }}>{c.value.toFixed(2)}</strong>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Predicción de las próximas 72 horas</h3>
          <button className="btn" disabled={forecasting} onClick={runForecast}>
            {forecasting ? "Calculando…" : `Predecir ${variableLabel(variable)}`}
          </button>
          {forecastError && <ErrorBox message={forecastError} />}
          {forecast && (
            <>
              <ForecastChart points={forecast.points} unit={unit} />
              <p className="muted small">
                Modelo: {forecast.model}. {forecast.r2 !== null && `R² en validación: ${forecast.r2}.`} La banda
                muestra el rango probable.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
