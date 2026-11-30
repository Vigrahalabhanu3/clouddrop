import { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { AssetGrid } from './components/AssetGrid';
import { AssetModal } from './components/AssetModal';
import { SetupModal } from './components/SetupModal';
import {
  deleteAsset,
  fetchAssets,
  fetchHealth,
  loadUnsignedConfig,
  uploadFileToCloudinary,
} from './lib/cloudinaryClient';
import type { CloudinaryAsset, HealthStatus, ResourceType, UploadItem } from './types/clouddrop';

export function App() {
  const [health, setHealth] = useState<HealthStatus>({
    ok: true,
    mode: 'unconfigured',
    cloudName: null,
    folder: 'clouddrop',
  });
  const [assets, setAssets] = useState<CloudinaryAsset[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [filter, setFilter] = useState<'all' | ResourceType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<CloudinaryAsset | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);

  const loadGallery = useCallback(async (cursor?: string) => {
    setLoadingAssets(true);
    setErrorMessage(null);
    try {
      const data = await fetchAssets({ nextCursor: cursor });
      setAssets((prev) => (cursor ? [...prev, ...data.resources] : data.resources));
      setNextCursor(data.nextCursor);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load assets');
    } finally {
      setLoadingAssets(false);
    }
  }, []);

  const refreshConnection = useCallback(async () => {
    const status = await fetchHealth();
    setHealth(status);
    if (status.mode === 'signed') {
      await loadGallery();
    }
  }, [loadGallery]);

  useEffect(() => {
    void refreshConnection();
  }, [refreshConnection]);

  const handleFilesSelected = async (files: File[]) => {
    if (health.mode === 'unconfigured') {
      setSetupOpen(true);
      return;
    }

    const newItems: UploadItem[] = files.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      progress: 0,
      status: 'uploading',
    }));

    setUploads((prev) => [...newItems, ...prev]);

    const unsignedConfig = health.mode === 'unsigned' ? loadUnsignedConfig() : null;

    await Promise.all(
      newItems.map(async (item) => {
        try {
          const uploadedAsset = await uploadFileToCloudinary(item.file, {
            mode: health.mode === 'signed' ? 'signed' : 'unsigned',
            unsignedConfig,
            folder: health.folder,
            onProgress: (pct) => {
              setUploads((prev) =>
                prev.map((u) => (u.id === item.id ? { ...u, progress: pct } : u)),
              );
            },
          });

          setUploads((prev) =>
            prev.map((u) =>
              u.id === item.id ? { ...u, progress: 100, status: 'success', asset: uploadedAsset } : u,
            ),
          );

          setAssets((prev) => {
            const exists = prev.some((a) => a.public_id === uploadedAsset.public_id);
            return exists ? prev : [uploadedAsset, ...prev];
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Upload failed';
          setUploads((prev) =>
            prev.map((u) => (u.id === item.id ? { ...u, status: 'error', error: message } : u)),
          );
        }
      }),
    );
  };

  const handleClearCompleted = () => {
    setUploads((prev) => prev.filter((u) => u.status === 'uploading' || u.status === 'queued'));
  };

  const handleDeleteAsset = async (asset: CloudinaryAsset) => {
    setErrorMessage(null);
    try {
      await deleteAsset(asset.public_id, asset.resource_type);
      setAssets((prev) => prev.filter((a) => a.public_id !== asset.public_id));
      if (selectedAsset?.public_id === asset.public_id) {
        setSelectedAsset(null);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete asset');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header
        health={health}
        loadingAssets={loadingAssets}
        onRefresh={() => void loadGallery()}
        onOpenSetup={() => setSetupOpen(true)}
      />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {errorMessage && (
          <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span className="flex-1">{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-medium text-rose-300 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        <DropZone
          mode={health.mode}
          uploads={uploads}
          onFilesSelected={(files) => void handleFilesSelected(files)}
          onClearCompleted={handleClearCompleted}
          onOpenSetup={() => setSetupOpen(true)}
        />

        <AssetGrid
          assets={assets}
          mode={health.mode}
          loading={loadingAssets}
          filter={filter}
          searchQuery={searchQuery}
          hasMore={Boolean(nextCursor)}
          onFilterChange={setFilter}
          onSearchChange={setSearchQuery}
          onSelectAsset={setSelectedAsset}
          onDeleteAsset={handleDeleteAsset}
          onLoadMore={() => nextCursor && void loadGallery(nextCursor)}
        />
      </main>

      <AssetModal asset={selectedAsset} onClose={() => setSelectedAsset(null)} />

      <SetupModal
        open={setupOpen}
        health={health}
        onClose={() => setSetupOpen(false)}
        onConfigUpdated={() => void refreshConnection()}
      />
    </div>
  );
}

export default App;
