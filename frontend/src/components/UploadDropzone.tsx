import { useRef, useState } from 'react';

import { uploadFile } from '../services/uploadApi';

type UploadDropzoneProps = {
  onUploaded: () => void;
};

export function UploadDropzone({ onUploaded }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const startUpload = async (file: File) => {
    setIsUploading(true);
    setProgress(0);
    setMessage(null);
    try {
      await uploadFile(file, setProgress);
      setMessage('Upload completed successfully');
      setSelectedFile(null);
      onUploaded();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer.files[0];
        if (file) {
          setSelectedFile(file);
        }
      }}
      className={`rounded-[2rem] border border-dashed p-6 transition ${isDragging ? 'border-cyan-300 bg-cyan-300/10' : 'border-white/15 bg-white/5'}`}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".csv,.xlsx,.xls,.pdf,.txt"
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          setSelectedFile(file);
        }}
      />

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">Drag & Drop Upload</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Upload CSV, Excel, PDF, or TXT</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
            Files are streamed to disk, validated by type and size, and processed into a normalized dataset.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white hover:border-cyan-300/40"
          >
            Choose file
          </button>
          <button
            type="button"
            disabled={!selectedFile || isUploading}
            onClick={() => selectedFile && void startUpload(selectedFile)}
            className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? 'Uploading...' : 'Start upload'}
          </button>
        </div>
      </div>

      {selectedFile ? (
        <p className="mt-4 text-sm text-slate-200">Selected: {selectedFile.name}</p>
      ) : null}

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-400">Progress {progress}%</p>
      {message ? <p className="mt-3 text-sm text-cyan-200">{message}</p> : null}
    </section>
  );
}
