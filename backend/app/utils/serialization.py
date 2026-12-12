import json

import pandas as pd

COLUMNS = ["station", "timestamp", "pm25", "pm10", "o3", "no2", "temperature", "humidity"]
NUMERIC = COLUMNS[2:]
CHUNK_ROWS = 500


def df_to_chunks(df: pd.DataFrame) -> list[str]:
    """Convierte el DataFrame en lotes JSON (texto) listos para guardar en Firestore."""
    d = df[COLUMNS].copy()
    d["timestamp"] = pd.to_datetime(d["timestamp"]).dt.strftime("%Y-%m-%dT%H:%M:%S")
    d = d.astype(object).where(d.notna(), None)
    records = d.to_dict("records")
    return [
        json.dumps(records[i : i + CHUNK_ROWS], ensure_ascii=False)
        for i in range(0, len(records), CHUNK_ROWS)
    ]


def chunks_to_df(chunks: list[str]) -> pd.DataFrame:
    records = [row for chunk in chunks for row in json.loads(chunk)]
    df = pd.DataFrame(records, columns=COLUMNS)
    df["timestamp"] = pd.to_datetime(df["timestamp"])
    for col in NUMERIC:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    return df
