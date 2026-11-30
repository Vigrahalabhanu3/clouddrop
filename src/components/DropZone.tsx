import { useRef, useState } from 'react';
import { UploadCloud, CheckCircle2, XCircle, Loader2, Trash2, Settings } from 'lucide-react';
import type { UploadItem, UploadMode } from '../types/clouddrop';
import { formatBytes } from '../lib/format';

interface DropZoneProps {
  mode: UploadMode;
  uploads: UploadItem[];
  onFilesSelected: (files: File[]) => void;
  onClearCompleted: () => void;
  onOpenSetup: () => void;
}

export function DropZone({
  mode,
  uploads,
  onFilesSelected,
  onClearCompleted,
  onOpenSetup,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isConfigured = mode !== 'unconfigured';

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isConfigured) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isConfigured) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
    e.target.value = '';
  };

  const hasFinished = uploads.some((u) => u.status === 'success' || u.status === 'error');

  return (
    <section className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => (isConfigured ? inputRef.current?.click() : onOpenSetup())}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (isConfigured) inputRef.current?.click();
            else onOpenSetup();
          }
        }}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all ${
          !isConfigured
            ? 'border-amber-500/30 bg-amber-950/10 hover:border-amber-500/50'
            : isDragging
              ? 'border-sky-400 bg-sky-500/10 shadow-lg shadow-sky-500/10'
              : 'border-slate-800 bg-slate-900/50 hover:border-sky-500/50 hover:bg-slate-900/80'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={handleInputChange}
          className="hidden"
          aria-label="Select files to upload"
        />

        <div
          className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl transition ${
            !isConfigured
              ? 'bg-amber-500/15 text-amber-400'
              : isDragging
                ? 'bg-sky-500/20 text-sky-300'
                : 'bg-slate-800 text-sky-400 group-hover:bg-sky-500/15'
          }`}
        >
          {isConfigured ? <UploadCloud className="h-7 w-7" /> : <Settings className="h-7 w-7" />}
        </div>

        {isConfigured ? (
          <>
            <h2 className="text-base font-semibold text-white">
              Drop files here or <span className="text-sky-400">browse</span>
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Supports images, videos, PDFs, and raw files — uploaded directly to Cloudinary
            </p>
          </>
        ) : (
          <>
            <h2 className="text-base font-semibold text-amber-200">
              Connect Cloudinary to start uploading
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-400">
              No Cloudinary credentials detected yet. Click here to configure Unsigned browser
              uploads or Signed Cloudflare Pages secrets.
            </p>
          </>
        )}
      </div>

      {uploads.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Upload Queue ({uploads.length})
            </h3>
            {hasFinished && (
              <button
                type="button"
                onClick={onClearCompleted}
                className="inline-flex items-center gap-1 text-xs text-slate-400 transition hover:text-slate-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear finished
              </button>
            )}
          </div>

          <ul className="space-y-2.5">
            {uploads.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2.5"
              >
                <div className="shrink-0">
                  {item.status === 'uploading' || item.status === 'queued' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                  ) : item.status === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-slate-200">{item.file.name}</p>
                    <span className="shrink-0 text-xs text-slate-400">
                      {formatBytes(item.file.size)}
                    </span>
                  </div>

                  {item.status === 'uploading' && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-sky-500 transition-all duration-150"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <span className="w-9 text-right text-xs font-medium text-sky-300">
                        {item.progress}%
                      </span>
                    </div>
                  )}

                  {item.status === 'error' && item.error && (
                    <p className="mt-1 text-xs text-rose-400">{item.error}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
