export interface Env {
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
  CLOUDINARY_UPLOAD_FOLDER?: string;
}

export interface ServerConfigStatus {
  configured: boolean;
  cloudName: string | null;
  folder: string;
  missing: string[];
}

export function getServerConfigStatus(env: Env): ServerConfigStatus {
  const cloudName = env.CLOUDINARY_CLOUD_NAME?.trim() || null;
  const apiKey = env.CLOUDINARY_API_KEY?.trim() || null;
  const apiSecret = env.CLOUDINARY_API_SECRET?.trim() || null;
  const folder = env.CLOUDINARY_UPLOAD_FOLDER?.trim() || 'clouddrop';

  const missing: string[] = [];
  if (!cloudName) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!apiKey) missing.push('CLOUDINARY_API_KEY');
  if (!apiSecret) missing.push('CLOUDINARY_API_SECRET');

  return {
    configured: missing.length === 0,
    cloudName,
    folder,
    missing,
  };
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

const EXCLUDED_SIGNATURE_KEYS = new Set(['file', 'cloud_name', 'resource_type', 'api_key']);

/**
 * Generates a Cloudinary SHA-1 signature using Web Crypto API (Workers-compatible).
 */
export async function signCloudinaryParams(
  params: Record<string, string | number | undefined>,
  apiSecret: string,
): Promise<string> {
  const sortedEntries = Object.entries(params)
    .filter(([key, value]) => !EXCLUDED_SIGNATURE_KEYS.has(key) && value !== undefined && value !== '')
    .sort(([a], [b]) => a.localeCompare(b));

  const payload = sortedEntries.map(([key, value]) => `${key}=${value}`).join('&') + apiSecret;
  const data = new TextEncoder().encode(payload);
  const digest = await crypto.subtle.digest('SHA-1', data);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function buildBasicAuthHeader(apiKey: string, apiSecret: string): string {
  return `Basic ${btoa(`${apiKey}:${apiSecret}`)}`;
}
