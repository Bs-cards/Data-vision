import numpy as np
import pandas as pd

from app.services import statistics
from app.services.cleaning import clean, quality_report
from app.services.forecasting import forecast


def make_df(hours=24 * 6):
    idx = pd.date_range("2026-11-01", periods=hours, freq="h")
    rng = np.random.default_rng(0)
    pm25 = 20 + 5 * np.sin(idx.hour / 24 * 2 * np.pi) + rng.normal(0, 1, hours)
    df = pd.DataFrame(
        {"station": "Norte", "timestamp": idx, "pm25": pm25, "pm10": pm25 * 1.5,
         "o3": 30.0, "no2": 15.0, "temperature": 28.0, "humidity": 70.0}
    )
    df.loc[5, "pm25"] = np.nan
    df.loc[10, "pm25"] = 900.0
    return df


def test_quality_detects_missing_and_outliers():
    q = quality_report(make_df())
    pm25 = next(v for v in q["variables"] if v["variable"] == "pm25")
    assert pm25["missing_pct"] > 0
    assert pm25["outliers"] >= 1


def test_clean_removes_outliers_and_fills_gaps():
    cleaned = clean(make_df())
    assert cleaned["pm25"].max() < 100
    assert cleaned["pm25"].isna().sum() == 0


def test_air_state_thresholds():
    assert statistics.air_state(8) == "Bueno"
    assert statistics.air_state(24.8) == "Moderado"
    assert statistics.air_state(200) == "Muy dañino"


def test_forecast_returns_requested_hours():
    result = forecast(clean(make_df()), "pm25", hours=24)
    assert len(result["points"]) == 24
    assert all(p["lower"] <= p["value"] <= p["upper"] for p in result["points"])
