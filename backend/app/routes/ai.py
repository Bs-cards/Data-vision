from fastapi import APIRouter, Depends, HTTPException

from app.auth import get_current_user
from app.firebase import get_firestore
from app.schemas import AIRequest, AIResponse
from app.services import ai_service, dataset_service, statistics
from app.services.cleaning import clean

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/interpret", response_model=AIResponse)
def interpret(body: AIRequest, uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    df = dataset_service.load_dataframe(fs, uid, body.dataset_id)
    if df is None or df.empty:
        raise HTTPException(404, "Dataset no encontrado o vacío")
    df = clean(df)
    answer, source = ai_service.interpret(
        statistics.summary(df), statistics.by_station(df), statistics.correlations(df), body.question
    )
    return {"answer": answer, "source": source}
