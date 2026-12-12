from dataclasses import dataclass
from datetime import datetime


@dataclass
class DatasetDoc:
    """Documento `users/{uid}/datasets/{id}` en Firestore.

    Las mediciones viven en la subcolección `chunks` (lotes de 500 filas en JSON),
    para respetar el límite de 1 MiB por documento y reducir el número de escrituras.
    """

    id: str
    name: str
    rows: int
    created_at: datetime

    @classmethod
    def from_snapshot(cls, doc_id: str, data: dict) -> "DatasetDoc":
        return cls(
            id=doc_id,
            name=data["name"],
            rows=int(data.get("rows", 0)),
            created_at=datetime.fromisoformat(data["created_at"]),
        )
