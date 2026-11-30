export type ResourceType = 'image' | 'video' | 'raw';

export interface CloudinaryAsset {
  public_id: string;
  asset_id?: string;
  format?: string;
  resource_type: ResourceType;
  created_at: string;
  bytes: number;
  width?: number;
  height?: number;
  secure_url: string;
  url: string;
  folder?: string;
  filename?: string;
  original_filename?: string;
}

export type UploadMode = 'signed' | 'unsigned' | 'unconfigured';

export interface HealthStatus {
  ok: boolean;
  mode: UploadMode;
  cloudName: string | null;
  folder: string;
  missing?: string[];
}

export interface UnsignedConfig {
  cloudName: string;
  uploadPreset: string;
  folder: string;
}

export interface UploadItem {
  id: string;
  file: File;
  progress: number;
  status: 'queued' | 'uploading' | 'success' | 'error';
  error?: string;
  asset?: CloudinaryAsset;
}
