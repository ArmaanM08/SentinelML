import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { StatusCard } from '../components/StatusCard';
import { UploadDropzone } from '../components/UploadDropzone';
import { useAuth } from '../context/AuthContext';
import { listUploads, deleteUploadById, deleteAllUploads, type UploadListItem } from '../services/uploadApi';

export function UploadsPage() {
  const { user, logout } = useAuth();
  const [uploads, setUploads] = useState<UploadListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUploads = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listUploads();
      setUploads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this upload? This action cannot be undone.')) return;
    try {
      await deleteUploadById(id);
      void loadUploads();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete upload');
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('Delete ALL uploads? This is irreversible.')) return;
    try {
      await deleteAllUploads();
      void loadUploads();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete all uploads');
    }
  };

  useEffect(() => {
    void loadUploads();
  }, []);

  const completed = uploads.filter((upload) => upload.status === 'completed').length;
  const failed = uploads.filter((upload) => upload.status === 'failed').length;
  const processing = uploads.filter((upload) => upload.status === 'processing').length;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_30%),linear-gradient(180deg,_#081120_0%,_#050814_100%)] px-6 py-8 text-slate-100 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">SentinelML Uploads</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Data Ingestion Dashboard</h1>
            <p className="mt-2 text-sm text-slate-300">Signed in as {user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm" to="/">Home</Link>
            <button onClick={logout} className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950">Logout</button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <StatusCard label="Completed" value={`${completed} files`} tone="success" />
          <StatusCard label="Processing" value={`${processing} files`} tone="warning" />
          <StatusCard label="Failed" value={`${failed} files`} tone="danger" />
        </section>

        <UploadDropzone onUploaded={() => void loadUploads()} />

        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Uploaded File History</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Recent uploads</h2>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => void loadUploads()} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
                Refresh
              </button>
              {user?.role === 'admin' ? (
                <button onClick={() => void handleDeleteAll()} className="rounded-full border border-red-400 bg-red-600/10 px-4 py-2 text-sm text-rose-300">
                  Delete All
                </button>
              ) : null}
            </div>
          </div>

          {isLoading ? <p className="mt-6 text-sm text-slate-300">Loading upload history...</p> : null}
          {error ? <p className="mt-6 text-sm text-rose-300">{error}</p> : null}

          <div className="mt-6 grid gap-4">
            {uploads.map((upload) => (
              <article key={upload.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-white">{upload.original_filename}</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {upload.file_extension.toUpperCase()} • {Math.round(upload.file_size / 1024)} KB • {upload.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-cyan-100">
                      {upload.status}
                    </div>
                    <div>
                      <button onClick={() => void handleDelete(upload.id)} className="rounded-full border border-rose-400 bg-rose-600/10 px-3 py-1 text-xs text-rose-200">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
                {upload.error_message ? <p className="mt-3 text-sm text-rose-300">{upload.error_message}</p> : null}
                {typeof upload.processed_rows === 'number' ? (
                  <p className="mt-3 text-sm text-slate-300">Processed rows: {upload.processed_rows}</p>
                ) : null}
              </article>
            ))}
            {!isLoading && uploads.length === 0 ? <p className="text-sm text-slate-400">No uploads yet.</p> : null}
          </div>
        </section>
      </div>
    </main>
  );
}
