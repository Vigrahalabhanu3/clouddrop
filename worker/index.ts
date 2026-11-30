import { Env, jsonResponse } from '../functions/api/_cloudinary';
import { handleDeleteAsset, handleGetAssets } from '../functions/api/assets';
import { handleHealth } from '../functions/api/health';
import { handleSignUpload } from '../functions/api/sign-upload';

interface WorkerEnv extends Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return handleHealth(env);
    }

    if (url.pathname === '/api/sign-upload' && request.method === 'POST') {
      return handleSignUpload(request, env);
    }

    if (url.pathname === '/api/assets') {
      if (request.method === 'GET') {
        return handleGetAssets(request, env);
      }
      if (request.method === 'DELETE') {
        return handleDeleteAsset(request, env);
      }
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
