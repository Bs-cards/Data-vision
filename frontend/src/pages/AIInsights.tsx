import { useState } from "react";

import { ErrorBox, Loading, NeedDataset } from "../components/StatusMessage";
import { useActiveDataset } from "../hooks/ActiveDatasetContext";
import { errorMessage } from "../services/api";
import { aiService } from "../services/aiService";
import type { AIResponse } from "../types";

const SUGGESTIONS = [
  "¿Qué dicen estos datos sobre la calidad del aire?",
  "¿Qué estación necesita más atención y por qué?",
  "¿Qué recomendaciones daría a personas con asma?",
];

export function AIInsights() {
  const { active } = useActiveDataset();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!active) return <NeedDataset />;

  const ask = async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      setResult(await aiService.interpret(active.id, q));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>Mira más allá de la próxima medición</h1>
        <p className="muted">Pregunta sobre tus datos y recibe una interpretación en lenguaje claro.</p>
      </header>

      <section className="card">
        <h3>Pregúntale a tus datos</h3>
        <div className="chips">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chip" onClick={() => { setQuestion(s); void ask(s); }}>{s}</button>
          ))}
        </div>
        <textarea
          rows={3}
          placeholder="Escribe tu pregunta (opcional)…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button className="btn" disabled={loading} onClick={() => ask(question)}>Interpretar datos</button>
        {loading && <Loading text="Analizando…" />}
        {error && <ErrorBox message={error} />}
      </section>

      {result && (
        <section className="card">
          <h3>Lo que dicen tus datos</h3>
          <p className="answer">{result.answer}</p>
          <p className="muted small">
            {result.source === "ai"
              ? "Respuesta generada con IA a partir de las estadísticas del conjunto."
              : "Interpretación local por reglas. Configura ANTHROPIC_API_KEY en el backend para activar la IA."}
          </p>
        </section>
      )}
    </>
  );
}
