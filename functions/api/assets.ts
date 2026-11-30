import {
  buildBasicAuthHeader,
  Env,
  getServerConfigStatus,
  jsonResponse,
  signCloudinaryParams,
} from './_cloudinary';

interface CloudinarySearchResource {
  public_id: string;
  asset_id?: string;
  format?: string;
  resource_type: 'image' | 'video' | 'raw';
  created_at: string;
  bytes: number;
  width?: number;
  height?: number;
  secure_url: string;
  url: string;
  folder?: string;
  filename?: string;
}

interface CloudinarySearchResponse {
  resources: CloudinarySearchResource[];
  next_cursor?: string;
  total_count?: number;
}

export async function handleGetAssets(request: Request, env: Env): Promise<Response> {
  const status = getServerConfigStatus(env);
  if (!status.configured || !status.cloudName || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return jsonResponse(
      {
        error: 'Server-side Cloudinary credentials are not configured.',
        configured: false,
      },
      503,
    );
  }

  const url = new URL(request.url);
  const resourceType = url.searchParams.get('resourceType') || 'all';
  const folder = url.searchParams.get('folder')?.trim() ?? status.folder;
  const query = url.searchParams.get('q')?.trim() || '';
  const nextCursor = url.searchParams.get('nextCursor')?.trim() || undefined;

  const expressions: string[] = [];
  if (folder && folder !== '*') {
    expressions.push(`folder="${folder}"`);
  }
  if (resourceType !== 'all' && ['image', 'video', 'raw'].includes(resourceType)) {
    expressions.push(`resource_type:${resourceType}`);
  }
  if (query) {
    const safeQuery = query.replace(/["\\]/g, '');
    expressions.push(`filename:${safeQuery}*`);
  }

  const searchBody: Record<string, unknown> = {
    expression:
      expressions.length > 0
        ? expressions.join(' AND ')
        : 'resource_type:image OR resource_type:video OR resource_type:raw',
    max_results: 30,
    sort_by: [{ created_at: 'desc' }],
  };
  if (nextCursor) {
    searchBody.next_cursor = nextCursor;
  }

  const response = await fetch(`https://api.cloudinary.com/v1_1/${status.cloudName}/resources/search`, {
    method: 'POST',
    headers: {
      Authorization: buildBasicAuthHeader(env.CLOUDINARY_API_KEY, env.CLOUDINARY_API_SECRET),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(searchBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    return jsonResponse(
      {
        error: 'Failed to fetch assets from Cloudinary.',
        details: errorText,
      },
      response.status,
    );
  }

  const data = (await response.json()) as CloudinarySearchResponse;

  return jsonResponse({
    resources: data.resources || [],
    nextCursor: data.next_cursor || null,
    totalCount: data.total_count ?? data.resources?.length ?? 0,
  });
}

interface DeleteAssetBody {
  publicId?: string;
  resourceType?: 'image' | 'video' | 'raw';
}

export async function handleDeleteAsset(request: Request, env: Env): Promise<Response> {
  const status = getServerConfigStatus(env);
  if (!status.configured || !status.cloudName || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return jsonResponse(
      {
        error: 'Server-side Cloudinary credentials are not configured.',
      },
      503,
    );
  }

  let body: DeleteAssetBody;
  try {
    body = (await request.json()) as DeleteAssetBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const publicId = body.publicId?.trim();
  const resourceType = body.resourceType || 'image';

  if (!publicId) {
    return jsonResponse({ error: 'publicId is required.' }, 400);
  }

  if (!['image', 'video', 'raw'].includes(resourceType)) {
    return jsonResponse({ error: 'Invalid resourceType.' }, 400);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = await signCloudinaryParams({ public_id: publicId, timestamp }, env.CLOUDINARY_API_SECRET);

  const formData = new FormData();
  formData.append('public_id', publicId);
  formData.append('timestamp', String(timestamp));
  formData.append('api_key', env.CLOUDINARY_API_KEY);
  formData.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${status.cloudName}/${resourceType}/destroy`,
    {
      method: 'POST',
      body: formData,
    },
  );

  const result = (await response.json()) as { result?: string; error?: { message?: string } };

  if (!response.ok || result.error) {
    return jsonResponse(
      {
        error: result.error?.message || 'Failed to delete asset from Cloudinary.',
      },
      response.ok ? 400 : response.status,
    );
  }

  return jsonResponse({ ok: true, result: result.result || 'ok' });
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) =>
  handleGetAssets(request, env);

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) =>
  handleDeleteAsset(request, env);
