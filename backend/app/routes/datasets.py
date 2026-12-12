from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.auth import get_current_user
from app.config import get_settings
from app.firebase import get_firestore
from app.schemas import DatasetOut, QualityReport, UploadResponse
from app.services import dataset_service
from app.services.cleaning import quality_report
from app.utils.files import read_table

router = APIRouter(prefix="/api/datasets", tags=["datasets"])


def _get_df(fs, uid: str, dataset_id: str):
    df = dataset_service.load_dataframe(fs, uid, dataset_id)
    if df is None:
        raise HTTPException(404, "Dataset no encontrado")
    return df


@router.get("", response_model=list[DatasetOut])
def list_datasets(uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    return dataset_service.list_datasets(fs, uid)


@router.post("/upload", response_model=UploadResponse)
async def upload(file: UploadFile = File(...), uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    content = await file.read()
    if len(content) > get_settings().max_upload_mb * 1024 * 1024:
        raise HTTPException(413, "El archivo supera el tamaño máximo permitido")
    filename = file.filename or "datos.csv"
    try:
        df = read_table(filename, content)
    except Exception as exc:  # archivo ilegible o sin columnas válidas
        raise HTTPException(400, f"No se pudo leer el archivo: {exc}") from exc
    dataset = dataset_service.create_dataset(fs, uid, filename, df)
    return {"dataset": dataset, "quality": quality_report(df)}


@router.post("/sample", response_model=UploadResponse)
def load_sample(uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    dataset, quality = dataset_service.import_sample(fs, uid)
    return {"dataset": dataset, "quality": quality}


@router.get("/{dataset_id}/quality", response_model=QualityReport)
def quality(dataset_id: str, uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    return quality_report(_get_df(fs, uid, dataset_id))


@router.get("/{dataset_id}/preview")
def preview(dataset_id: str, limit: int = 15, uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    df = _get_df(fs, uid, dataset_id).sort_values("timestamp").head(min(limit, 100))
    df["timestamp"] = df["timestamp"].dt.strftime("%Y-%m-%d %H:%M")
    return df.astype(object).where(df.notna(), None).to_dict("records")


@router.delete("/{dataset_id}", status_code=204)
def delete(dataset_id: str, uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    if not dataset_service.delete_dataset(fs, uid, dataset_id):
        raise HTTPException(404, "Dataset no encontrado")
