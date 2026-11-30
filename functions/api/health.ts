import { Env, getServerConfigStatus, jsonResponse } from './_cloudinary';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const status = getServerConfigStatus(env);

  return jsonResponse({
    ok: true,
    mode: status.configured ? 'signed' : 'unconfigured',
    cloudName: status.cloudName,
    folder: status.folder,
  });
};
