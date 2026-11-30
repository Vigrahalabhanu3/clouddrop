import { useState } from 'react';
import { ShieldCheck, Globe, X, Trash2 } from 'lucide-react';
import type { HealthStatus, UnsignedConfig } from '../types/clouddrop';
import { clearUnsignedConfig, loadUnsignedConfig, saveUnsignedConfig } from '../lib/cloudinaryClient';

interface SetupModalProps {
  open: boolean;
  health: HealthStatus;
  onClose: () => void;
  onConfigUpdated: () => void;
}

export function SetupModal({ open, health, onClose, onConfigUpdated }: SetupModalProps) {
  const existing = loadUnsignedConfig();
  const [tab, setTab] = useState<'unsigned' | 'signed'>(
    health.mode === 'signed' ? 'signed' : 'unsigned',
  );
  const [cloudName, setCloudName] = useState(existing?.cloudName || '');
  const [uploadPreset, setUploadPreset] = useState(existing?.uploadPreset || '');
  const [folder, setFolder] = useState(existing?.folder || 'clouddrop');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSaveUnsigned = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudName.trim() || !uploadPreset.trim()) {
      setError('Both Cloud Name and Unsigned Upload Preset are required.');
      return;
    }
    const cfg: UnsignedConfig = {
      cloudName: cloudName.trim(),
      uploadPreset: uploadPreset.trim(),
      folder: folder.trim() || 'clouddrop',
    };
    saveUnsignedConfig(cfg);
    setError('');
    onConfigUpdated();
    onClose();
  };

  const handleClearUnsigned = () => {
    clearUnsignedConfig();
    setCloudName('');
    setUploadPreset('');
    setFolder('clouddrop');
    onConfigUpdated();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Cloudinary Configuration"
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 className="text-base font-semibold text-white">Cloudinary Configuration</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close configuration"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setTab('unsigned')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition ${
                tab === 'unsigned' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Unsigned (Browser)
            </button>
            <button
              type="button"
              onClick={() => setTab('signed')}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition ${
                tab === 'signed' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Signed (Cloudflare Pages)
            </button>
          </div>

          {tab === 'unsigned' ? (
            <form onSubmit={handleSaveUnsigned} className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-400">
                Use an <strong className="text-slate-200">Unsigned Upload Preset</strong> from your
                Cloudinary Console (Settings → Upload → Upload presets) for instant browser uploads.
                Settings are saved locally in your browser.
              </p>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Cloud Name</label>
                <input
                  type="text"
                  value={cloudName}
                  onChange={(e) => setCloudName(e.target.value)}
                  placeholder="e.g. demo"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Unsigned Upload Preset
                </label>
                <input
                  type="text"
                  value={uploadPreset}
                  onChange={(e) => setUploadPreset(e.target.value)}
                  placeholder="e.g. clouddrop_unsigned"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Target Folder
                </label>
                <input
                  type="text"
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                  placeholder="clouddrop"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-sky-500 focus:outline-none"
                />
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <div className="flex items-center justify-between pt-2">
                {existing ? (
                  <button
                    type="button"
                    onClick={handleClearUnsigned}
                    className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear saved config
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="submit"
                  className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-medium text-white transition hover:bg-sky-400"
                >
                  Save & Connect
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-xs leading-relaxed text-slate-300">
              <div
                className={`rounded-xl border p-3 ${
                  health.mode === 'signed'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-slate-800 bg-slate-950 text-slate-300'
                }`}
              >
                <p>
                  Status:{' '}
                  <strong>
                    {health.mode === 'signed'
                      ? `Active (${health.cloudName})`
                      : 'Server credentials not detected'}
                  </strong>
                </p>
                {health.missing && health.missing.length > 0 && (
                  <p className="mt-1.5 text-[11px] text-amber-300">
                    Missing at runtime: <code className="font-mono">{health.missing.join(', ')}</code>
                  </p>
                )}
              </div>

              <p className="text-slate-400">
                Signed Mode enables secure HMAC-SHA1 uploads, full Cloudinary gallery listing, and
                asset deletion via Cloudflare Pages Functions (<code className="text-sky-300">/api/*</code>).
              </p>

              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <p className="font-semibold text-white">Local Development (.dev.vars)</p>
                <pre className="overflow-x-auto font-mono text-[11px] text-sky-300">
{`CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_UPLOAD_FOLDER=clouddrop`}
                </pre>
                <p className="text-slate-400">
                  Run locally with: <code className="text-slate-200">npm run build && npx wrangler pages dev dist</code>
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <p className="font-semibold text-white">Cloudflare Pages Production</p>
                <p className="text-slate-400">
                  Add the same 4 variables under{' '}
                  <strong className="text-slate-200">
                    Cloudflare Dashboard → Workers & Pages → clouddrop → Settings → Environment variables
                  </strong>{' '}
                  (mark API Key & Secret as encrypted).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
