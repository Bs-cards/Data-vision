from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DatasetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    rows: int
    created_at: datetime


class VariableQuality(BaseModel):
    variable: str
    missing_pct: float
    outliers: int


class QualityReport(BaseModel):
    total_rows: int
    duplicates: int
    stations: int
    variables: list[VariableQuality]


class UploadResponse(BaseModel):
    dataset: DatasetOut
    quality: QualityReport


class VariableStats(BaseModel):
    variable: str
    mean: float | None
    min: float | None
    max: float | None
    std: float | None
    count: int


class Summary(BaseModel):
    rows: int
    stations: int
    date_start: datetime | None
    date_end: datetime | None
    pm25_mean: float | None
    air_state: str | None
    worst_station: str | None
    variables: list[VariableStats]


class SeriesPoint(BaseModel):
    timestamp: datetime
    value: float


class StationStat(BaseModel):
    station: str
    mean: float
    max: float


class HourlyPoint(BaseModel):
    hour: int
    value: float


class Correlation(BaseModel):
    x: str
    y: str
    value: float


class ForecastPoint(BaseModel):
    timestamp: datetime
    value: float
    lower: float
    upper: float


class ForecastResponse(BaseModel):
    variable: str
    model: str
    r2: float | None
    points: list[ForecastPoint]


class AIRequest(BaseModel):
    dataset_id: str
    question: str | None = None


class AIResponse(BaseModel):
    answer: str
    source: str  # "ai" | "local"
