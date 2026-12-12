import io
import re
import unicodedata

import pandas as pd

ALIASES = {
    "station": "station", "estacion": "station", "sitio": "station",
    "timestamp": "timestamp", "fecha": "timestamp", "date": "timestamp",
    "datetime": "timestamp", "fecha_hora": "timestamp",
    "pm25": "pm25", "pm2.5": "pm25", "pm2_5": "pm25", "pm_2_5": "pm25",
    "pm10": "pm10", "pm_10": "pm10",
    "o3": "o3", "ozono": "o3",
    "no2": "no2",
    "temperature": "temperature", "temperatura": "temperature", "temp": "temperature",
    "humidity": "humidity", "humedad": "humidity",
}


def _norm(col: str) -> str:
    text = unicodedata.normalize("NFKD", str(col)).encode("ascii", "ignore").decode()
    text = re.sub(r"\(.*?\)", "", text).strip().lower()
    return re.sub(r"[\s\-]+", "_", text).strip("_")


def read_table(filename: str, content: bytes) -> pd.DataFrame:
    """Lee un CSV o Excel y devuelve un DataFrame con columnas estándar."""
    if filename.lower().endswith((".xlsx", ".xls")):
        raw = pd.read_excel(io.BytesIO(content))
    else:
        try:
            text = content.decode("utf-8-sig")
        except UnicodeDecodeError:
            text = content.decode("latin-1")
        raw = pd.read_csv(io.StringIO(text), sep=None, engine="python")

    renamed = {}
    for col in raw.columns:
        key = _norm(col)
        if key in ALIASES and ALIASES[key] not in renamed.values():
            renamed[col] = ALIASES[key]
    df = raw.rename(columns=renamed)[list(renamed.values())]

    if "timestamp" not in df.columns:
        raise ValueError("El archivo debe tener una columna de fecha (fecha / timestamp).")
    if not any(c in df.columns for c in ["pm25", "pm10", "o3", "no2", "temperature", "humidity"]):
        raise ValueError("No se encontró ninguna variable (PM2.5, PM10, O3, NO2, temperatura, humedad).")

    if "station" not in df.columns:
        df["station"] = "Estación 1"
    df["station"] = df["station"].astype(str).str.strip()
    df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
    df = df.dropna(subset=["timestamp"])
    for col in ["pm25", "pm10", "o3", "no2", "temperature", "humidity"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
        else:
            df[col] = float("nan")
    return df[["station", "timestamp", "pm25", "pm10", "o3", "no2", "temperature", "humidity"]]
