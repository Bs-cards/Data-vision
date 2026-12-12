import math

import pandas as pd

from app.services.cleaning import VARIABLES


def _f(value) -> float | None:
    if value is None:
        return None
    value = float(value)
    return None if math.isnan(value) or math.isinf(value) else round(value, 2)


def air_state(pm25: float | None) -> str | None:
    """Estado de calidad del aire según PM2.5 (µg/m³, escala EPA)."""
    if pm25 is None:
        return None
    if pm25 <= 12:
        return "Bueno"
    if pm25 <= 35.4:
        return "Moderado"
    if pm25 <= 55.4:
        return "Dañino para sensibles"
    if pm25 <= 150.4:
        return "Dañino"
    return "Muy dañino"


def summary(df: pd.DataFrame) -> dict:
    pm25_mean = _f(df["pm25"].mean())
    by_station = df.groupby("station")["pm25"].mean().dropna()
    stats = []
    for var in VARIABLES:
        s = df[var].dropna()
        stats.append(
            {
                "variable": var,
                "mean": _f(s.mean()) if len(s) else None,
                "min": _f(s.min()) if len(s) else None,
                "max": _f(s.max()) if len(s) else None,
                "std": _f(s.std()) if len(s) > 1 else None,
                "count": int(len(s)),
            }
        )
    return {
        "rows": int(len(df)),
        "stations": int(df["station"].nunique()),
        "date_start": df["timestamp"].min().to_pydatetime() if len(df) else None,
        "date_end": df["timestamp"].max().to_pydatetime() if len(df) else None,
        "pm25_mean": pm25_mean,
        "air_state": air_state(pm25_mean),
        "worst_station": by_station.idxmax() if len(by_station) else None,
        "variables": stats,
    }


def timeseries(df: pd.DataFrame, variable: str, station: str | None = None, freq: str = "h") -> list[dict]:
    data = df if not station else df[df["station"] == station]
    s = data.set_index("timestamp")[variable].resample(freq).mean().dropna()
    return [{"timestamp": ts.to_pydatetime(), "value": _f(v)} for ts, v in s.items()]


def by_station(df: pd.DataFrame, variable: str = "pm25") -> list[dict]:
    g = df.groupby("station")[variable].agg(["mean", "max"]).dropna()
    return [
        {"station": name, "mean": _f(row["mean"]), "max": _f(row["max"])}
        for name, row in g.sort_values("mean", ascending=False).iterrows()
    ]


def hourly_profile(df: pd.DataFrame, variable: str, station: str | None = None) -> list[dict]:
    data = df if not station else df[df["station"] == station]
    g = data.groupby(data["timestamp"].dt.hour)[variable].mean().dropna()
    return [{"hour": int(h), "value": _f(v)} for h, v in g.items()]


def correlations(df: pd.DataFrame) -> list[dict]:
    cols = [v for v in VARIABLES if df[v].notna().sum() > 2]
    corr = df[cols].corr()
    out = []
    for i, x in enumerate(cols):
        for y in cols[i + 1:]:
            value = _f(corr.loc[x, y])
            if value is not None:
                out.append({"x": x, "y": y, "value": value})
    return sorted(out, key=lambda c: abs(c["value"]), reverse=True)
