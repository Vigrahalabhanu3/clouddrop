import type { CloudinaryAsset } from '../types/clouddrop';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getAssetDisplayName(asset: CloudinaryAsset): string {
  if (asset.filename) {
    return asset.format ? `${asset.filename}.${asset.format}` : asset.filename;
  }
  if (asset.original_filename) {
    return asset.format ? `${asset.original_filename}.${asset.format}` : asset.original_filename;
  }
  const parts = asset.public_id.split('/');
  const last = parts[parts.length - 1] || asset.public_id;
  return asset.format && !last.endsWith(`.${asset.format}`) ? `${last}.${asset.format}` : last;
}

function injectCloudinaryTransformation(secureUrl: string, transformation: string): string {
  const marker = '/upload/';
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;
  return `${secureUrl.slice(0, idx + marker.length)}${transformation}/${secureUrl.slice(idx + marker.length)}`;
}

export function getOptimizedUrl(asset: CloudinaryAsset, width?: number): string {
  if (asset.resource_type === 'raw') {
    return asset.secure_url;
  }
  const transforms = ['f_auto', 'q_auto'];
  if (width && asset.resource_type === 'image') {
    transforms.push(`w_${width}`, 'c_limit');
  }
  return injectCloudinaryTransformation(asset.secure_url, transforms.join(','));
}

export function getDownloadUrl(asset: CloudinaryAsset): string {
  return injectCloudinaryTransformation(asset.secure_url, 'fl_attachment');
}
