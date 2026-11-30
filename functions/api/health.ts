import { Env, getServerConfigStatus, jsonResponse } from './_cloudinary';

export async function handleHealth(env: Env): Promise<Response> {
  const status = getServerConfigStatus(env);

  return jsonResponse({
    ok: true,
    mode: status.configured ? 'signed' : 'unconfigured',
    cloudName: status.cloudName,
    folder: status.folder,
    missing: status.missing,
  });
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => handleHealth(env);
