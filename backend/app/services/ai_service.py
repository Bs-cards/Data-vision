import httpx

from app.config import get_settings

SYSTEM = (
    "Eres un analista de calidad del aire. Responde en español, en máximo 150 palabras, "
    "con lenguaje claro para ciudadanos, basándote solo en los datos entregados."
)


def _context(summary: dict, stations: list[dict], correlations: list[dict]) -> str:
    lines = [
        f"Registros: {summary['rows']} en {summary['stations']} estaciones.",
        f"PM2.5 promedio: {summary['pm25_mean']} µg/m³ ({summary['air_state']}).",
        f"Estación con mayor PM2.5: {summary['worst_station']}.",
    ]
    lines += [f"- {s['station']}: PM2.5 promedio {s['mean']}, máximo {s['max']}" for s in stations]
    lines += [f"- Correlación {c['x']}~{c['y']}: {c['value']}" for c in correlations[:4]]
    return "\n".join(lines)


def local_interpretation(summary: dict, stations: list[dict]) -> str:
    """Respaldo sin API: interpretación simple basada en reglas."""
    state = summary["air_state"] or "sin datos"
    text = (
        f"El promedio de PM2.5 es {summary['pm25_mean']} µg/m³, lo que se considera «{state}». "
        f"La estación con mayor concentración es {summary['worst_station']}."
    )
    if state in ("Dañino para sensibles", "Dañino", "Muy dañino"):
        text += " Se recomienda que personas sensibles reduzcan la actividad física al aire libre."
    elif state == "Moderado":
        text += " Es aceptable para la mayoría, pero conviene vigilar a personas con asma o problemas respiratorios."
    else:
        text += " Las condiciones son favorables para actividades al aire libre."
    if len(stations) > 1:
        text += f" La diferencia entre estaciones es de {round(stations[0]['mean'] - stations[-1]['mean'], 1)} µg/m³."
    return text


def interpret(summary: dict, stations: list[dict], correlations: list[dict], question: str | None) -> tuple[str, str]:
    settings = get_settings()
    if not settings.anthropic_api_key:
        return local_interpretation(summary, stations), "local"

    prompt = _context(summary, stations, correlations)
    prompt += f"\n\nPregunta: {question}" if question else "\n\nExplica qué dicen estos datos y qué recomiendas."
    try:
        resp = httpx.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": settings.anthropic_api_key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": settings.ai_model,
                "max_tokens": 600,
                "system": SYSTEM,
                "messages": [{"role": "user", "content": prompt}],
            },
            timeout=45,
        )
        resp.raise_for_status()
        return resp.json()["content"][0]["text"], "ai"
    except (httpx.HTTPError, KeyError, IndexError):
        return local_interpretation(summary, stations), "local"
