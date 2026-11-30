import { describe, expect, it } from 'vitest';
import {
  formatBytes,
  getAssetDisplayName,
  getDownloadUrl,
  getOptimizedUrl,
} from './format';
import type { CloudinaryAsset } from '../types/clouddrop';

const sampleImage: CloudinaryAsset = {
  public_id: 'clouddrop/sunset_photo',
  format: 'jpg',
  resource_type: 'image',
  created_at: '2026-11-30T10:00:00Z',
  bytes: 153600,
  width: 1920,
  height: 1080,
  secure_url: 'https://res.cloudinary.com/demo/image/upload/v1700000000/clouddrop/sunset_photo.jpg',
  url: 'http://res.cloudinary.com/demo/image/upload/v1700000000/clouddrop/sunset_photo.jpg',
};

const sampleRaw: CloudinaryAsset = {
  public_id: 'clouddrop/report_v1',
  format: 'pdf',
  resource_type: 'raw',
  created_at: '2026-11-30T10:00:00Z',
  bytes: 2097152,
  secure_url: 'https://res.cloudinary.com/demo/raw/upload/v1700000000/clouddrop/report_v1.pdf',
  url: 'http://res.cloudinary.com/demo/raw/upload/v1700000000/clouddrop/report_v1.pdf',
};

describe('formatBytes', () => {
  it('formats zero and positive byte sizes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.0 MB');
  });
});

describe('getAssetDisplayName', () => {
  it('uses filename and format when present', () => {
    expect(getAssetDisplayName({ ...sampleImage, filename: 'vacation' })).toBe('vacation.jpg');
  });

  it('falls back to last segment of public_id', () => {
    expect(getAssetDisplayName(sampleImage)).toBe('sunset_photo.jpg');
  });
});

describe('Cloudinary URL transformations', () => {
  it('injects f_auto,q_auto and optional width for images', () => {
    expect(getOptimizedUrl(sampleImage)).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/v1700000000/clouddrop/sunset_photo.jpg',
    );
    expect(getOptimizedUrl(sampleImage, 480)).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_480,c_limit/v1700000000/clouddrop/sunset_photo.jpg',
    );
  });

  it('leaves raw file URLs untouched for optimized URL', () => {
    expect(getOptimizedUrl(sampleRaw)).toBe(sampleRaw.secure_url);
  });

  it('injects fl_attachment for direct download URLs', () => {
    expect(getDownloadUrl(sampleImage)).toBe(
      'https://res.cloudinary.com/demo/image/upload/fl_attachment/v1700000000/clouddrop/sunset_photo.jpg',
    );
  });
});
