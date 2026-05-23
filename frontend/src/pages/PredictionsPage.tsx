import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { AnalyticsChart } from '../components/AnalyticsChart';
import { ConfidenceMeter } from '../components/ConfidenceMeter';
import { PredictionCard } from '../components/PredictionCard';
import { useAuth } from '../context/AuthContext';
import { getPredictionMetrics, predict, retrainModel, type PredictionMetrics, type PredictionResponse, type RetrainResponse } from '../services/predictionApi';

const defaultFeatures = {
  feature_a: 0.5,
  feature_b: 0.4,
  feature_c: 0.6,
};

export function PredictionsPage() {
  const { user, logout } = useAuth();
  const [features, setFeatures] = useState(defaultFeatures);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [metrics, setMetrics] = useState<PredictionMetrics | null>(null);
  const [retrainResult, setRetrainResult] = useState<RetrainResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = async () => {
    try {
      const data = await getPredictionMetrics();
      setMetrics(data);
    } catch {
      setMetrics(null);
    }
  };

  useEffect(() => {
    void loadMetrics();
  }, []);

  const handlePredict = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await predict(features);
      setPrediction(result);
      await loadMetrics();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await retrainModel();
      setRetrainResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Retraining failed');
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    return [
      { label: 'Positive Rate', value: metrics?.positive_rate ?? 0 },
      { label: 'Average Confidence', value: metrics?.average_confidence ?? 0 },
      { label: 'Anomaly Rate', value: metrics?.anomaly_rate ?? 0 },
    ];
  }, [metrics]);

  const anomalyScorePercent = prediction ? Math.max(0, Math.min(1, prediction.anomaly_score)) : 0;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_30%),linear-gradient(180deg,_#081120_0%,_#050814_100%)] px-6 py-8 text-slate-100 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">SentinelML Predictions</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Predictive Analytics Dashboard</h1>
            <p className="mt-2 text-sm text-slate-300">Signed in as {user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm" to="/uploads">Uploads</Link>
            <Link className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm" to="/automation">Automation</Link>
            <Link className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm" to={prediction?.metadata?.record_id ? `/explainability?predictionId=${prediction.metadata.record_id}` : '/explainability'}>
              Explainability
            </Link>
            <button onClick={logout} className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950">Logout</button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          <PredictionCard title="Prediction" value={prediction?.prediction ?? 'Pending'} tone={prediction?.prediction === 'positive' ? 'positive' : 'default'} detail="Current classification output" />
          <PredictionCard title="Anomaly" value={prediction?.anomaly_label ?? 'Pending'} tone={prediction?.anomaly_label === 'anomaly' ? 'negative' : 'positive'} detail={`Rate ${prediction ? `${(anomalyScorePercent * 100).toFixed(1)}%` : '0.0%'}`} />
          <PredictionCard title="Records" value={String(metrics?.total_predictions ?? 0)} detail="Logged predictions" />
          <PredictionCard title="Model" value={prediction?.model_version ?? 'v1'} detail="Loaded artifact version" />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <form onSubmit={handlePredict} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">Prediction Cards</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Enter feature values</h2>
            </div>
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
            {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <button disabled={loading} className="rounded-full bg-cyan-400 px-4 py-3 text-sm font-medium text-slate-950 disabled:opacity-60">
                {loading ? 'Running...' : 'Generate prediction'}
              </button>
              <button type="button" disabled={loading} onClick={() => void handleRetrain()} className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm text-white disabled:opacity-60">
                Retrain model
              </button>
            </div>

            {prediction ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <ConfidenceMeter label="Confidence score" value={prediction.confidence} />
                <ConfidenceMeter label="Anomaly rate" value={anomalyScorePercent} />
              </div>
            ) : null}
          </form>

          <div className="space-y-6">
            <AnalyticsChart data={chartData} />
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Retraining Output</p>
              {retrainResult ? (
                <div className="mt-4 space-y-3 text-sm text-slate-300">
                  <p>Rows trained: {retrainResult.rows_trained}</p>
                  <p>Accuracy: {(retrainResult.accuracy * 100).toFixed(1)}%</p>
                  <p>ROC AUC: {(retrainResult.roc_auc * 100).toFixed(1)}%</p>
                  <p>Classifier artifact: {retrainResult.classifier_path}</p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-300">Trigger retraining to refresh the saved classifier and anomaly detector.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
