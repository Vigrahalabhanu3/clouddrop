import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';

describe('CloudDrop App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows setup prompt when Cloudinary is unconfigured', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          ok: true,
          mode: 'unconfigured',
          cloudName: null,
          folder: 'clouddrop',
        }),
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Setup Required')).toBeInTheDocument();
    });
    expect(screen.getByText('Connect Cloudinary to start uploading')).toBeInTheDocument();
  });

  it('allows configuring Unsigned Mode in SetupModal', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          ok: true,
          mode: 'unconfigured',
          cloudName: null,
          folder: 'clouddrop',
        }),
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Setup Required')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Configure'));
    expect(screen.getByText('Cloudinary Configuration')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('e.g. demo'), {
      target: { value: 'test-cloud' },
    });
    fireEvent.change(screen.getByPlaceholderText('e.g. clouddrop_unsigned'), {
      target: { value: 'test_preset' },
    });
    fireEvent.click(screen.getByText('Save & Connect'));

    await waitFor(() => {
      expect(screen.getByText('Unsigned (test-cloud)')).toBeInTheDocument();
    });
  });

  it('loads and displays assets in Signed Mode', async () => {
    const mockFetch = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/health')) {
        return Promise.resolve({
          ok: true,
          headers: new Headers({ 'content-type': 'application/json' }),
          json: async () => ({
            ok: true,
            mode: 'signed',
            cloudName: 'prod-cloud',
            folder: 'clouddrop',
          }),
        });
      }
      if (url.includes('/api/assets')) {
        return Promise.resolve({
          ok: true,
          headers: new Headers({ 'content-type': 'application/json' }),
          json: async () => ({
            resources: [
              {
                public_id: 'clouddrop/architecture_diagram',
                format: 'png',
                resource_type: 'image',
                created_at: '2026-11-30T10:00:00Z',
                bytes: 45120,
                width: 1200,
                height: 800,
                secure_url:
                  'https://res.cloudinary.com/prod-cloud/image/upload/v1/clouddrop/architecture_diagram.png',
                url: 'http://res.cloudinary.com/prod-cloud/image/upload/v1/clouddrop/architecture_diagram.png',
              },
            ],
            nextCursor: null,
            totalCount: 1,
          }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Signed (prod-cloud)')).toBeInTheDocument();
      expect(screen.getByText('architecture_diagram.png')).toBeInTheDocument();
    });
  });
});
