import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileText, X } from 'lucide-react';
import type { CloudinaryAsset } from '../types/clouddrop';
import {
  formatBytes,
  formatDate,
  getAssetDisplayName,
  getDownloadUrl,
  getOptimizedUrl,
} from '../lib/format';

interface AssetModalProps {
  asset: CloudinaryAsset | null;
  onClose: () => void;
}

export function AssetModal({ asset, onClose }: AssetModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!asset) return null;

  const displayName = getAssetDisplayName(asset);
  const optimizedUrl = getOptimizedUrl(asset);
  const downloadUrl = getDownloadUrl(asset);

  const copyText = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const links = [
    { key: 'optimized', label: 'Optimized CDN URL (f_auto, q_auto)', value: optimizedUrl },
    { key: 'original', label: 'Original Secure URL', value: asset.secure_url },
    { key: 'download', label: 'Direct Download URL', value: downloadUrl },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-2 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={displayName}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5 sm:px-5 sm:py-4">
          <h2 className="truncate pr-4 text-sm font-semibold text-white sm:text-base">
            {displayName}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-4 sm:space-y-5 sm:p-5">
          <div className="flex max-h-72 items-center justify-center overflow-hidden rounded-xl bg-slate-950 p-2 sm:max-h-96">
            {asset.resource_type === 'image' ? (
              <img
                src={optimizedUrl}
                alt={displayName}
                className="max-h-68 w-auto rounded-lg object-contain sm:max-h-88"
              />
            ) : asset.resource_type === 'video' ? (
              <video src={asset.secure_url} controls className="max-h-68 w-full rounded-lg sm:max-h-88" />
            ) : (
              <div className="flex flex-col items-center gap-3 py-10 text-slate-300">
                <FileText className="h-12 w-12 text-sky-400" />
                <p className="text-center text-sm">
                  Preview not available for raw file ({asset.format || 'file'})
                </p>
                <a
                  href={downloadUrl}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-medium text-white hover:bg-sky-400"
                >
                  <Download className="h-4 w-4" />
                  Download File
                </a>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs sm:grid-cols-4 sm:p-4">
            <div>
              <p className="text-slate-500">Type</p>
              <p className="mt-0.5 font-medium text-slate-200 uppercase">
                {asset.resource_type} {asset.format ? `(${asset.format})` : ''}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Size</p>
              <p className="mt-0.5 font-medium text-slate-200">{formatBytes(asset.bytes)}</p>
            </div>
            <div>
              <p className="text-slate-500">Dimensions</p>
              <p className="mt-0.5 font-medium text-slate-200">
                {asset.width && asset.height ? `${asset.width} × ${asset.height}` : '—'}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Uploaded</p>
              <p className="mt-0.5 font-medium text-slate-200">{formatDate(asset.created_at)}</p>
            </div>
          </div>

          <div className="space-y-3">
            {links.map((item) => (
              <div key={item.key} className="space-y-1">
                <label className="text-xs font-medium text-slate-400">{item.label}</label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    readOnly
                    value={item.value}
                    className="w-full min-w-0 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copyText(item.key, item.value)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                  >
                    {copiedKey === item.key ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-4">
            <a
              href={asset.secure_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 sm:flex-initial"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Original
            </a>
            <a
              href={downloadUrl}
              download={displayName}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-xs font-medium text-white hover:bg-sky-400 sm:flex-initial"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
