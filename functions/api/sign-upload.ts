import { Env, getServerConfigStatus, jsonResponse, signCloudinaryParams } from './_cloudinary';

interface SignUploadBody {
  folder?: string;
  publicId?: string;
}

export async function handleSignUpload(request: Request, env: Env): Promise<Response> {
  const status = getServerConfigStatus(env);
  if (!status.configured || !status.cloudName || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return jsonResponse(
      {
        error:
          'Server-side Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
      },
      503,
    );
  }

  let body: SignUploadBody = {};
  try {
    const text = await request.text();
    if (text) {
      body = JSON.parse(text) as SignUploadBody;
    }
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const folder = body.folder?.trim() || status.folder;
  const publicId = body.publicId?.trim() || undefined;
  const timestamp = Math.floor(Date.now() / 1000);

  const paramsToSign: Record<string, string | number | undefined> = {
    folder,
    public_id: publicId,
    timestamp,
  };

  const signature = await signCloudinaryParams(paramsToSign, env.CLOUDINARY_API_SECRET);

  return jsonResponse({
    signature,
    timestamp,
    apiKey: env.CLOUDINARY_API_KEY,
    cloudName: status.cloudName,
    folder,
  });
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) =>
  handleSignUpload(request, env);
