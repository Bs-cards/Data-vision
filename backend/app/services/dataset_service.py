from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

from app.models import DatasetDoc
from app.services.cleaning import quality_report
from app.utils.files import read_table
from app.utils.serialization import chunks_to_df, df_to_chunks

SAMPLE = Path(__file__).resolve().parent.parent / "data" / "muestra_barranquilla.csv"
BATCH_SIZE = 20  # lotes por escritura (cada lote pesa ~60 KB)


def _datasets(fs, uid: str):
    return fs.collection("users").document(uid).collection("datasets")


def create_dataset(fs, uid: str, name: str, df: pd.DataFrame) -> DatasetDoc:
    ref = _datasets(fs, uid).document()
    chunks_ref = ref.collection("chunks")

    batch, pending = fs.batch(), 0
    for i, payload in enumerate(df_to_chunks(df)):
        batch.set(chunks_ref.document(f"{i:06d}"), {"index": i, "data": payload})
        pending += 1
        if pending >= BATCH_SIZE:
            batch.commit()
            batch, pending = fs.batch(), 0
    if pending:
        batch.commit()

    # El documento principal se escribe al final: si algo falla antes, el conjunto no aparece.
    created = datetime.now(timezone.utc).isoformat()
    data = {"name": name, "rows": int(len(df)), "created_at": created}
    ref.set(data)
    return DatasetDoc.from_snapshot(ref.id, data)


def import_file(fs, uid: str, filename: str, content: bytes) -> tuple[DatasetDoc, dict]:
    df = read_table(filename, content)
    return create_dataset(fs, uid, filename, df), quality_report(df)


def import_sample(fs, uid: str) -> tuple[DatasetDoc, dict]:
    return import_file(fs, uid, SAMPLE.name, SAMPLE.read_bytes())


def list_datasets(fs, uid: str) -> list[DatasetDoc]:
    items = [DatasetDoc.from_snapshot(s.id, s.to_dict()) for s in _datasets(fs, uid).stream()]
    return sorted(items, key=lambda d: d.created_at, reverse=True)


def get_dataset(fs, uid: str, dataset_id: str) -> DatasetDoc | None:
    snap = _datasets(fs, uid).document(dataset_id).get()
    return DatasetDoc.from_snapshot(snap.id, snap.to_dict()) if snap.exists else None


def delete_dataset(fs, uid: str, dataset_id: str) -> bool:
    ref = _datasets(fs, uid).document(dataset_id)
    if not ref.get().exists:
        return False
    batch, pending = fs.batch(), 0
    for snap in ref.collection("chunks").stream():
        batch.delete(snap.reference)
        pending += 1
        if pending >= 400:
            batch.commit()
            batch, pending = fs.batch(), 0
    if pending:
        batch.commit()
    ref.delete()
    return True


def load_dataframe(fs, uid: str, dataset_id: str) -> pd.DataFrame | None:
    ref = _datasets(fs, uid).document(dataset_id)
    if not ref.get().exists:
        return None
    snaps = sorted((s.to_dict() for s in ref.collection("chunks").stream()), key=lambda c: c["index"])
    return chunks_to_df([c["data"] for c in snaps])
