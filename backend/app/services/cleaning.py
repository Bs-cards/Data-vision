import numpy as np
import pandas as pd

VARIABLES = ["pm25", "pm10", "o3", "no2", "temperature", "humidity"]
POLLUTANTS = ["pm25", "pm10", "o3", "no2"]


def _outlier_mask(series: pd.Series, variable: str) -> pd.Series:
    mask = pd.Series(False, index=series.index)
    if variable in POLLUTANTS:
        mask |= series < 0
    if variable == "humidity":
        mask |= (series < 0) | (series > 100)
    valid = series.dropna()
    if len(valid) >= 8:
        q1, q3 = valid.quantile(0.25), valid.quantile(0.75)
        iqr = q3 - q1
        if iqr > 0:
            mask |= (series < q1 - 3 * iqr) | (series > q3 + 3 * iqr)
    return mask.fillna(False)


def quality_report(df: pd.DataFrame) -> dict:
    variables = []
    for var in VARIABLES:
        s = df[var]
        variables.append(
            {
                "variable": var,
                "missing_pct": round(float(s.isna().mean() * 100), 1),
                "outliers": int(_outlier_mask(s, var).sum()),
            }
        )
    return {
        "total_rows": int(len(df)),
        "duplicates": int(df.duplicated(subset=["station", "timestamp"]).sum()),
        "stations": int(df["station"].nunique()),
        "variables": variables,
    }


def clean(df: pd.DataFrame, missing: str = "interpolate", remove_outliers: bool = True) -> pd.DataFrame:
    """Elimina duplicados, marca atípicos como nulos y trata los valores faltantes."""
    out = df.drop_duplicates(subset=["station", "timestamp"]).sort_values(["station", "timestamp"]).copy()
    if remove_outliers:
        for var in VARIABLES:
            out.loc[_outlier_mask(out[var], var), var] = np.nan

    if missing == "drop":
        out = out.dropna(subset=["pm25"]) if out["pm25"].notna().any() else out
    elif missing == "mean":
        for var in VARIABLES:
            out[var] = out.groupby("station")[var].transform(lambda s: s.fillna(s.mean()))
    else:  # interpolate
        parts = []
        for _, g in out.groupby("station"):
            g = g.set_index("timestamp")
            g[VARIABLES] = g[VARIABLES].interpolate(method="time", limit=6, limit_direction="both")
            parts.append(g.reset_index())
        out = pd.concat(parts, ignore_index=True) if parts else out
    return out.reset_index(drop=True)
