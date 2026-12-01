import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from '../../services/api';
import { ApiClientError } from '../api';

describe('API Service', () => {
  const mockGet = vi.fn();
  const mockPost = vi.fn();
  const mockPut = vi.fn();
  const mockDelete = vi.fn();
  const mockPatch = vi.fn();
  const mockCsrf = vi.fn();
  const mockRefreshCsrf = vi.fn();
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock the fetch implementation
    const originalFetch = global.fetch;
    (global as any).fetch = vi.fn();

    // Mock all API methods
    api.get = mockGet;
    api.post = mockPost;
    api.put = mockPut;
    api.delete = mockDelete;
    api.patch = mockPatch;
    api.request = mockGet; // Default to GET
  });

  describe('CSRF token management', () => {
    it('gets CSRF token on first request for POST/PUT/DELETE', async () => {
      const csrfToken = 'mock-csrf-token';
      const csrfResponse = { csrfToken: csrfToken };

      // Mock initial CSRF token request
      (global as any).fetch
        .mockResolvedValueOnce(
          new Response(JSON.stringify(csrfResponse), { status: 200 })
        );
      // Mock actual API request
      mockPost.mockResolvedValueOnce({ data: 'success' });

      await api.post('/api/tasks', { title: 'Test task' });

      // Should have called CSRF token request first
      expect((global as any).fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/csrf-token'),
        expect.objectContaining({ method: 'GET' })
      );
    });

    it('retries with refreshed CSRF token on 403', async () => {
      const csrfToken1 = 'token1';
      const csrfToken2 = 'token2';
      const csrfResponse1 = { csrfToken: csrfToken1 };
      const csrfResponse2 = { csrfToken: csrfToken2 };
      const apiError = { status: 403, code: 'CSRF_FAILURE' };

      // First fetch: get token
      (global as any).fetch
        .mockResolvedValueOnce(
          new Response(JSON.stringify(csrfResponse1), { status: 200 })
        );
      // Second fetch: refresh token
      (global as any).fetch
        .mockResolvedValueOnce(
          new Response(JSON.stringify(csrfResponse2), { status: 200 })
        );
      // Third fetch: actual API request
      (global as any).fetch
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ data: 'success' }), { status: 201 })
        );

      await api.post('/api/tasks', { title: 'Test' });

      // Should have called CSRF token refresh
      expect((global as any).fetch).toHaveBeenCalledTimes(3);
      expect(mockPost).toHaveBeenCalled();
    });
  });

  it('handles API errors correctly', async () => {
    // Mock 404 response
    (global as any).fetch
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
      );

    await expect(api.get('/api/tasks/123')).rejects.toMatchObject({
      status: 404,
      message: 'Not found'
    });
  });

  it('handles network errors', async () => {
    (global as any).fetch.mockRejectedValueOnce(new Error('Network error'));

    await expect(api.get('/api/tasks')).rejects.toMatchObject({
      status: 0,
      message: 'Network error'
    });
  });

  it('uses abort signal for cancellation', async () => {
    const abortController = new AbortController();
    const signal = abortController.signal;

    // Mock fetch that respects abort signal
    (global as any).fetch
      .mockResolvedValueOnce(
        new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Timeout')), 1000);
          abortController.signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            resolve({ data: 'success' });
          });
        })
      );

    await api.get('/api/tasks', { signal });

    expect(abortController.signal.aborted).toBe(true);
  });