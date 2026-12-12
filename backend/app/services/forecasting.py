import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import r2_score

LAGS = (1, 24)


def _hourly_series(df: pd.DataFrame, variable: str, station: str | None) -> pd.Series:
    data = df if not station else df[df["station"] == station]
    s = data.set_index("timestamp")[variable].resample("h").mean()
    return s.interpolate(limit=6).dropna()


def _row(ts: pd.Timestamp, history: list[float]) -> list[float]:
    return [
        np.sin(2 * np.pi * ts.hour / 24),
        np.cos(2 * np.pi * ts.hour / 24),
        ts.dayofweek,
        *[history[-lag] for lag in LAGS],
    ]


def forecast(df: pd.DataFrame, variable: str = "pm25", station: str | None = None, hours: int = 72) -> dict:
    s = _hourly_series(df, variable, station)
    if len(s) < 72:
        raise ValueError("Se necesitan al menos 72 horas de datos para predecir.")

    values = s.values.tolist()
    X, y = [], []
    for i in range(max(LAGS), len(s)):
        X.append(_row(s.index[i], values[:i]))
        y.append(values[i])
    X, y = np.array(X), np.array(y)

    split = int(len(y) * 0.8)
    model = GradientBoostingRegressor(n_estimators=150, max_depth=3, random_state=42)
    model.fit(X[:split], y[:split])
    r2 = float(r2_score(y[split:], model.predict(X[split:]))) if len(y) - split >= 2 else None
    sd = float(np.std(y[split:] - model.predict(X[split:]))) if len(y) - split >= 2 else float(np.std(y) * 0.3)
    model.fit(X, y)

    history = list(values)
    ts = s.index[-1]
    points = []
    for step in range(1, hours + 1):
        ts = ts + pd.Timedelta(hours=1)
        pred = max(0.0, float(model.predict(np.array([_row(ts, history)]))[0]))
        history.append(pred)
        band = 1.28 * sd * (1 + 0.05 * np.sqrt(step))
        points.append(
            {
                "timestamp": ts.to_pydatetime(),
                "value": round(pred, 2),
                "lower": round(max(0.0, pred - band), 2),
                "upper": round(pred + band, 2),
            }
        )
    return {
        "variable": variable,
        "model": "GradientBoostingRegressor (lags 1h y 24h + ciclo diario)",
        "r2": None if r2 is None else round(r2, 3),
        "points": points,
    }
