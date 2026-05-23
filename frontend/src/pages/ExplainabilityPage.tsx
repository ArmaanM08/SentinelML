import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { ConfidenceMeter } from '../components/ConfidenceMeter';
import { ExplanationCard } from '../components/ExplanationCard';
import { FeatureImportanceChart } from '../components/FeatureImportanceChart';
import { useAuth } from '../context/AuthContext';
import { explainPrediction, getExplanationLogs, type ExplainResponse, type ExplanationLog } from '../services/explainabilityApi';

const defaultFeatures = {
  feature_a: 0.5,
  feature_b: 0.4,
  feature_c: 0.6,
};

export function ExplainabilityPage() {
  const { user, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const [predictionId, setPredictionId] = useState(searchParams.get('predictionId') ?? '');
  const [context, setContext] = useState('Operational context and recent business observations');
  const [features, setFeatures] = useState(defaultFeatures);
  const [result, setResult] = useState<ExplainResponse | null>(null);
  const [logs, setLogs] = useState<ExplanationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = async () => {
    try {
      const data = await getExplanationLogs();
      setLogs(data);
    } catch {
      setLogs([]);
    }
  };

  useEffect(() => {
    void loadLogs();
  }, []);

  const handleExplain = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await explainPrediction({
        prediction_id: predictionId ? Number(predictionId) : null,
        features: predictionId ? undefined : features,
        context,
      });
      setResult(response);
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Explainability request failed');
    } finally {
      setLoading(false);
    }
  };

  const featureData = useMemo(() => {
    if (!result) {
      return [
        { label: 'Feature A', value: 0 },
        { label: 'Feature B', value: 0 },
        { label: 'Feature C', value: 0 },
      ];
    }

    return Object.entries(result.feature_importance).map(([label, value]) => ({ label, value }));
  }, [result]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_30%),linear-gradient(180deg,_#081120_0%,_#050814_100%)] px-6 py-8 text-slate-100 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">SentinelML Explainability</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Enterprise AI  Explanation Dashboard</h1>
            <p className="mt-2 text-sm text-slate-300">Signed in as {user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm" to="/predictions">Predictions</Link>
            <button onClick={logout} className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950">Logout</button>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <form onSubmit={handleExplain} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">Conversational AI Query Box</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Explain a stored prediction or raw feature set</h2>
            </div>

            <div className="mt-6 grid gap-4">
              <label className="block">
                <span className="text-sm text-slate-300">Prediction ID</span>
                <input
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300"
                  value={predictionId}
                  onChange={(event) => setPredictionId(event.target.value)}
                  placeholder="Leave empty to explain current features"
                  type="number"
                />
              </label>
              <label className="block">
                <span className="text-sm text-slate-300">Context</span>
                <textarea
                  className="mt-2 min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300"
                  value={context}
                  onChange={(event) => setContext(event.target.value)}
                />
              </label>
            </div>

            {!predictionId ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {(['feature_a', 'feature_b', 'feature_c'] as const).map((key) => (
                  <label key={key} className="block">
                    <span className="text-sm text-slate-300">{key}</span>
                    <input
                      className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300"
                      type="number"
                      step="0.01"
                      value={features[key]}
                      onChange={(event) => setFeatures((current) => ({ ...current, [key]: Number(event.target.value) }))}
                    />
                  </label>
                ))}
              </div>
            ) : null}

            {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
            <button disabled={loading} className="mt-6 rounded-full bg-cyan-400 px-4 py-3 text-sm font-medium text-slate-950 disabled:opacity-60">
              {loading ? 'Explaining...' : 'Generate explanation'}
            </button>

            {result ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <ConfidenceMeter label="Confidence" value={result.confidence} />
                <ConfidenceMeter label="Confidence score" value={result.confidence_score} />
              </div>
            ) : null}
          </form>

          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <ExplanationCard title="Prediction Breakdown" text={result?.explanation ?? 'Run an explanation to see the model narrative.'} />
              <ExplanationCard title="Confidence Label" text={result?.confidence_label ?? 'Pending'} tone={result?.confidence_label === 'very high' || result?.confidence_label === 'high' ? 'positive' : 'default'} />
            </div>
            <FeatureImportanceChart data={featureData} />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Summary Cards</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <ExplanationCard title="Top Positive Drivers" text={result?.top_positive_features.join(', ') || 'No positive drivers yet'} tone="positive" />
              <ExplanationCard title="Top Negative Drivers" text={result?.top_negative_features.join(', ') || 'No negative drivers yet'} tone="negative" />
            </div>
            <div className="mt-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm text-cyan-50">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">Narrative</p>
              <p className="mt-2 leading-6">{result?.narrative ?? 'The explanation narrative will appear here after analysis.'}</p>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Explanation Logs</p>
            <div className="mt-4 grid gap-3">
              {logs.map((log) => (
                <article key={log.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-white">{log.prediction_id ? `Prediction #${log.prediction_id}` : 'Ad-hoc explanation'}</p>
                    <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-cyan-100">
                      {log.method}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{log.explanation_text}</p>
                </article>
              ))}
              {!logs.length ? <p className="text-sm text-slate-400">No explanation logs yet.</p> : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
