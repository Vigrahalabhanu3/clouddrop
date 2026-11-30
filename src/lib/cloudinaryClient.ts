import type { CloudinaryAsset, HealthStatus, ResourceType, UnsignedConfig } from '../types/clouddrop';

const UNSIGNED_STORAGE_KEY = 'clouddrop_unsigned_config_v1';

export function loadUnsignedConfig(): UnsignedConfig | null {
  try {
    const envCloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
    const envPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();
    const envFolder = import.meta.env.VITE_CLOUDINARY_FOLDER?.trim() || 'clouddrop';

    const raw = localStorage.getItem(UNSIGNED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UnsignedConfig>;
      if (parsed.cloudName?.trim() && parsed.uploadPreset?.trim()) {
        return {
          cloudName: parsed.cloudName.trim(),
          uploadPreset: parsed.uploadPreset.trim(),
          folder: parsed.folder?.trim() || 'clouddrop',
        };
      }
    }

    if (envCloud && envPreset) {
      return {
        cloudName: envCloud,
        uploadPreset: envPreset,
        folder: envFolder,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveUnsignedConfig(config: UnsignedConfig): void {
  localStorage.setItem(UNSIGNED_STORAGE_KEY, JSON.stringify(config));
}

export function clearUnsignedConfig(): void {
  localStorage.removeItem(UNSIGNED_STORAGE_KEY);
}

export async function fetchHealth(): Promise<HealthStatus> {
  const unsigned = loadUnsignedConfig();

  try {
    const res = await fetch('/api/health', { headers: { Accept: 'application/json' } });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as HealthStatus;
      if (data.mode === 'signed') {
        return data;
      }
      if (unsigned) {
        return {
          ok: true,
          mode: 'unsigned',
          cloudName: unsigned.cloudName,
          folder: unsigned.folder,
        };
      }
      return data;
    }
  } catch {
    // Running without Pages Functions (e.g., plain `vite dev`)
  }

  if (unsigned) {
    return {
      ok: true,
      mode: 'unsigned',
      cloudName: unsigned.cloudName,
      folder: unsigned.folder,
    };
  }

  return {
    ok: true,
    mode: 'unconfigured',
    cloudName: null,
    folder: 'clouddrop',
  };
}

export interface FetchAssetsParams {
  resourceType?: 'all' | ResourceType;
  folder?: string;
  q?: string;
  nextCursor?: string;
}

export interface FetchAssetsResponse {
  resources: CloudinaryAsset[];
  nextCursor: string | null;
  totalCount: number;
}

export async function fetchAssets(params: FetchAssetsParams = {}): Promise<FetchAssetsResponse> {
  const search = new URLSearchParams();
  if (params.resourceType) search.set('resourceType', params.resourceType);
  if (params.folder !== undefined) search.set('folder', params.folder);
  if (params.q) search.set('q', params.q);
  if (params.nextCursor) search.set('nextCursor', params.nextCursor);

  const res = await fetch(`/api/assets?${search.toString()}`);
  const data = (await res.json()) as FetchAssetsResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch assets');
  }
  return data;
}

export async function deleteAsset(publicId: string, resourceType: ResourceType): Promise<void> {
  const res = await fetch('/api/assets', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId, resourceType }),
  });
  const data = (await res.json()) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Failed to delete asset');
  }
}

interface SignUploadResponse {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

export interface UploadOptions {
  mode: 'signed' | 'unsigned';
  unsignedConfig?: UnsignedConfig | null;
  folder?: string;
  onProgress?: (percent: number) => void;
}

export async function uploadFileToCloudinary(
  file: File,
  options: UploadOptions,
): Promise<CloudinaryAsset> {
  const formData = new FormData();
  formData.append('file', file);

  let cloudName: string;

  if (options.mode === 'signed') {
    const signRes = await fetch('/api/sign-upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder: options.folder }),
    });
    const signData = (await signRes.json()) as SignUploadResponse & { error?: string };
    if (!signRes.ok) {
      throw new Error(signData.error || 'Failed to sign upload');
    }

    cloudName = signData.cloudName;
    formData.append('api_key', signData.apiKey);
    formData.append('timestamp', String(signData.timestamp));
    formData.append('signature', signData.signature);
    if (signData.folder) {
      formData.append('folder', signData.folder);
    }
  } else {
    const cfg = options.unsignedConfig;
    if (!cfg?.cloudName || !cfg?.uploadPreset) {
      throw new Error('Unsigned Cloudinary configuration is missing.');
    }
    cloudName = cfg.cloudName;
    formData.append('upload_preset', cfg.uploadPreset);
    if (cfg.folder) {
      formData.append('folder', cfg.folder);
    }
  }

  return new Promise<CloudinaryAsset>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && options.onProgress) {
        const pct = Math.round((event.loaded / event.total) * 100);
        options.onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText) as CloudinaryAsset & {
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parsed);
        } else {
          reject(new Error(parsed.error?.message || `Upload failed with status ${xhr.status}`));
        }
      } catch {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading to Cloudinary.'));
    };

    xhr.send(formData);
  });
}
