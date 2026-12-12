from fastapi import APIRouter, Depends, HTTPException, Query

from app.auth import get_current_user
from app.firebase import get_firestore
from app.schemas import (
    Correlation, ForecastResponse, HourlyPoint, SeriesPoint, StationStat, Summary,
)
from app.services import dataset_service, forecasting, statistics
from app.services.cleaning import VARIABLES, clean

router = APIRouter(prefix="/api/analysis", tags=["analysis"])


def _df(fs, uid: str, dataset_id: str, do_clean: bool):
    df = dataset_service.load_dataframe(fs, uid, dataset_id)
    if df is None or df.empty:
        raise HTTPException(404, "Dataset no encontrado o vacío")
    return clean(df) if do_clean else df


def _check(variable: str):
    if variable not in VARIABLES:
        raise HTTPException(400, f"Variable inválida. Usa una de: {', '.join(VARIABLES)}")


@router.get("/{dataset_id}/summary", response_model=Summary)
def summary(dataset_id: str, clean_data: bool = Query(True, alias="clean"),
            uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    return statistics.summary(_df(fs, uid, dataset_id, clean_data))


@router.get("/{dataset_id}/timeseries", response_model=list[SeriesPoint])
def timeseries(
    dataset_id: str, variable: str = "pm25", station: str | None = None, freq: str = "h",
    clean_data: bool = Query(True, alias="clean"),
    uid: str = Depends(get_current_user), fs=Depends(get_firestore),
):
    _check(variable)
    if freq not in ("h", "D"):
        raise HTTPException(400, "freq debe ser 'h' o 'D'")
    return statistics.timeseries(_df(fs, uid, dataset_id, clean_data), variable, station, freq)


@router.get("/{dataset_id}/by-station", response_model=list[StationStat])
def by_station(dataset_id: str, variable: str = "pm25", clean_data: bool = Query(True, alias="clean"),
               uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    _check(variable)
    return statistics.by_station(_df(fs, uid, dataset_id, clean_data), variable)


@router.get("/{dataset_id}/hourly", response_model=list[HourlyPoint])
def hourly(dataset_id: str, variable: str = "pm25", station: str | None = None,
           clean_data: bool = Query(True, alias="clean"),
           uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    _check(variable)
    return statistics.hourly_profile(_df(fs, uid, dataset_id, clean_data), variable, station)


@router.get("/{dataset_id}/correlations", response_model=list[Correlation])
def correlations(dataset_id: str, clean_data: bool = Query(True, alias="clean"),
                 uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    return statistics.correlations(_df(fs, uid, dataset_id, clean_data))


@router.get("/{dataset_id}/forecast", response_model=ForecastResponse)
def forecast(dataset_id: str, variable: str = "pm25", station: str | None = None,
             hours: int = Query(72, ge=6, le=168),
             uid: str = Depends(get_current_user), fs=Depends(get_firestore)):
    _check(variable)
    try:
        return forecasting.forecast(_df(fs, uid, dataset_id, True), variable, station, hours)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
