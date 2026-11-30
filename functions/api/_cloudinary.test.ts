import { describe, expect, it } from 'vitest';
import {
  buildBasicAuthHeader,
  getServerConfigStatus,
  signCloudinaryParams,
} from './_cloudinary';

describe('Cloudflare Pages Cloudinary helpers', () => {
  it('computes Cloudinary SHA-1 signature deterministically', async () => {
    // SHA-1("public_id=sample&timestamp=1315060510abcd")
    const sig = await signCloudinaryParams(
      { timestamp: 1315060510, public_id: 'sample', file: 'ignored', api_key: 'ignored' },
      'abcd',
    );
    expect(sig).toBe('c3470533147774275dd37996cc4d0e68fd03cd4f');
    expect(sig).toHaveLength(40);
  });

  it('detects configured vs unconfigured server env', () => {
    expect(getServerConfigStatus({})).toEqual({
      configured: false,
      cloudName: null,
      folder: 'clouddrop',
      missing: ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'],
    });

    expect(
      getServerConfigStatus({
        CLOUDINARY_CLOUD_NAME: 'my-cloud',
        CLOUDINARY_API_KEY: '12345',
        CLOUDINARY_API_SECRET: 'secret',
        CLOUDINARY_UPLOAD_FOLDER: 'uploads',
      }),
    ).toEqual({
      configured: true,
      cloudName: 'my-cloud',
      folder: 'uploads',
      missing: [],
    });
  });

  it('formats HTTP Basic auth header', () => {
    expect(buildBasicAuthHeader('key', 'secret')).toBe(`Basic ${btoa('key:secret')}`);
  });
});
