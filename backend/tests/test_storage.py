"""Prueba el guardado en Firestore con un Firestore falso en memoria."""
import uuid
from pathlib import Path

from app.services import dataset_service
from app.utils.files import read_table

SAMPLE = Path(__file__).resolve().parent.parent / "app" / "data" / "muestra_barranquilla.csv"


class Snap:
    def __init__(self, ref, data):
        self.reference, self.id, self._data = ref, ref.id, data

    @property
    def exists(self):
        return self._data is not None

    def to_dict(self):
        return dict(self._data) if self._data is not None else None


class Doc:
    def __init__(self, store, path):
        self.store, self.path, self.id = store, path, path.rsplit("/", 1)[-1]

    def collection(self, name):
        return Col(self.store, f"{self.path}/{name}")

    def set(self, data):
        self.store[self.path] = dict(data)

    def get(self):
        return Snap(self, self.store.get(self.path))

    def delete(self):
        self.store.pop(self.path, None)


class Col:
    def __init__(self, store, path):
        self.store, self.path = store, path

    def document(self, doc_id=None):
        return Doc(self.store, f"{self.path}/{doc_id or uuid.uuid4().hex}")

    def stream(self):
        return [
            Snap(Doc(self.store, p), self.store[p])
            for p in sorted(self.store)
            if p.rsplit("/", 1)[0] == self.path
        ]


class Batch:
    def set(self, ref, data):
        ref.set(data)

    def delete(self, ref):
        ref.delete()

    def commit(self):
        pass


class FakeFirestore:
    def __init__(self):
        self.store = {}

    def collection(self, name):
        return Col(self.store, name)

    def batch(self):
        return Batch()


def _df():
    return read_table("m.csv", SAMPLE.read_bytes())


def test_roundtrip_keeps_rows_and_missing_values():
    fs, df = FakeFirestore(), _df()
    ds = dataset_service.create_dataset(fs, "ana", "m.csv", df)
    loaded = dataset_service.load_dataframe(fs, "ana", ds.id)
    assert len(loaded) == len(df) == ds.rows
    assert loaded["pm25"].isna().sum() == df["pm25"].isna().sum()
    assert list(loaded["station"].unique()) == list(df["station"].unique())


def test_each_user_only_sees_their_own_data():
    fs = FakeFirestore()
    ds = dataset_service.create_dataset(fs, "ana", "m.csv", _df())
    assert dataset_service.list_datasets(fs, "luis") == []
    assert dataset_service.load_dataframe(fs, "luis", ds.id) is None
    assert [d.id for d in dataset_service.list_datasets(fs, "ana")] == [ds.id]


def test_delete_removes_dataset_and_chunks():
    fs = FakeFirestore()
    ds = dataset_service.create_dataset(fs, "ana", "m.csv", _df())
    assert dataset_service.delete_dataset(fs, "ana", ds.id) is True
    assert dataset_service.get_dataset(fs, "ana", ds.id) is None
    assert fs.store == {}
    assert dataset_service.delete_dataset(fs, "ana", ds.id) is False
