import { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Search,
  Trash2,
  Loader2,
} from 'lucide-react';
import type { CloudinaryAsset, ResourceType, UploadMode } from '../types/clouddrop';
import {
  formatBytes,
  formatDate,
  getAssetDisplayName,
  getDownloadUrl,
  getOptimizedUrl,
} from '../lib/format';

interface AssetGridProps {
  assets: CloudinaryAsset[];
  mode: UploadMode;
  loading: boolean;
  filter: 'all' | ResourceType;
  searchQuery: string;
  hasMore: boolean;
  onFilterChange: (filter: 'all' | ResourceType) => void;
  onSearchChange: (q: string) => void;
  onSelectAsset: (asset: CloudinaryAsset) => void;
  onDeleteAsset: (asset: CloudinaryAsset) => Promise<void>;
  onLoadMore: () => void;
}

export function AssetGrid({
  assets,
  mode,
  loading,
  filter,
  searchQuery,
  hasMore,
  onFilterChange,
  onSearchChange,
  onSelectAsset,
  onDeleteAsset,
  onLoadMore,
}: AssetGridProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCopy = async (e: React.MouseEvent, asset: CloudinaryAsset) => {
    e.stopPropagation();
    const url = getOptimizedUrl(asset);
    await navigator.clipboard.writeText(url);
    setCopiedId(asset.public_id);
    setTimeout(() => setCopiedId((prev) => (prev === asset.public_id ? null : prev)), 1800);
  };

  const handleDelete = async (e: React.MouseEvent, asset: CloudinaryAsset) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${getAssetDisplayName(asset)}" from Cloudinary?`)) {
      return;
    }
    setDeletingId(asset.public_id);
    try {
      await onDeleteAsset(asset);
    } finally {
      setDeletingId(null);
    }
  };

  const filters: Array<{ value: 'all' | ResourceType; label: string }> = [
    { value: 'all', label: 'All' },
    { value: 'image', label: 'Images' },
    { value: 'video', label: 'Videos' },
    { value: 'raw', label: 'Files' },
  ];

  const filteredAssets = assets.filter((asset) => {
    if (filter !== 'all' && asset.resource_type !== filter) return false;
    if (searchQuery.trim()) {
      const name = getAssetDisplayName(asset).toLowerCase();
      return name.includes(searchQuery.trim().toLowerCase());
    }
    return true;
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70 p-1 sm:w-auto">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onFilterChange(item.value)}
              className={`flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition sm:flex-initial ${
                filter === item.value
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by filename..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/70 py-2 pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {loading && assets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/40 py-16 text-slate-400">
          <Loader2 className="mb-3 h-7 w-7 animate-spin text-sky-400" />
          <p className="text-sm">Loading assets from Cloudinary...</p>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/40 px-6 py-16 text-center">
          <ImageIcon className="mb-3 h-8 w-8 text-slate-600" />
          <p className="text-sm font-medium text-slate-300">No files to display yet</p>
          <p className="mt-1 text-xs text-slate-500">
            {mode === 'unsigned'
              ? 'Files you upload in this session will appear here. Signed Mode enables full cloud gallery listing.'
              : 'Drop a file above to upload it to Cloudinary.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAssets.map((asset) => {
            const displayName = getAssetDisplayName(asset);
            const isCopied = copiedId === asset.public_id;
            const isDeleting = deletingId === asset.public_id;

            return (
              <article
                key={asset.public_id}
                onClick={() => onSelectAsset(asset)}
                className="group min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/60 transition hover:border-sky-500/40 hover:bg-slate-900"
              >
                <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-slate-950 p-2">
                  {asset.resource_type === 'image' ? (
                    <img
                      src={getOptimizedUrl(asset, 640)}
                      alt={displayName}
                      loading="lazy"
                      className="max-h-full max-w-full rounded-lg object-contain transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : asset.resource_type === 'video' ? (
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Film className="h-10 w-10 text-indigo-400" />
                      <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-xs font-medium text-indigo-300 uppercase">
                        {asset.format || 'video'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <FileText className="h-10 w-10 text-sky-400" />
                      <span className="rounded bg-sky-500/15 px-2 py-0.5 text-xs font-medium text-sky-300 uppercase">
                        {asset.format || 'file'}
                      </span>
                    </div>
                  )}

                  <span className="absolute top-2.5 left-2.5 rounded-md bg-slate-950/85 px-2 py-0.5 text-[11px] font-medium text-slate-300 uppercase backdrop-blur-sm">
                    {asset.resource_type}
                  </span>
                </div>

                <div className="space-y-3 p-3.5 sm:p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-medium text-slate-100" title={displayName}>
                      {displayName}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {formatBytes(asset.bytes)} · {formatDate(asset.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, asset)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy URL
                          </>
                        )}
                      </button>

                      <a
                        href={getDownloadUrl(asset)}
                        onClick={(e) => e.stopPropagation()}
                        download={displayName}
                        title="Download file"
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg bg-slate-800 p-1.5 text-slate-300 transition hover:bg-slate-700 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>

                      <a
                        href={asset.secure_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Open in new tab"
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg bg-slate-800 p-1.5 text-slate-300 transition hover:bg-slate-700 hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {mode === 'signed' && (
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, asset)}
                        disabled={isDeleting}
                        title="Delete from Cloudinary"
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loading}
            className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
    </section>
  );
}
