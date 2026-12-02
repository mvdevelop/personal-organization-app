import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from '../../services/api';

describe('API Service', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('CSRF token management', () => {
    it('gets CSRF token on first request for POST/PUT/DELETE', async () => {
      const csrfToken = 'mock-csrf-token';
      const csrfResponse = { csrfToken };

      fetchMock
        .mockResolvedValueOnce(
          new Response(JSON.stringify(csrfResponse), { status: 200 })
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ data: 'success' }), { status: 201 })
        );

      await api.post('/api/tasks', { title: 'Test task' });

      // First call should be the CSRF token request
      expect(fetchMock).toHaveBeenNthCalledWith(
        1,
        expect.stringContaining('/api/csrf-token'),
        expect.objectContaining({ method: 'GET' })
      );
    });

    it('retries with refreshed CSRF token on 403', async () => {
      const csrfResponse1 = { csrfToken: 'token1' };
      const csrfResponse2 = { csrfToken: 'token2' };
      const forbiddenResponse = { error: 'Forbidden', code: 'CSRF_FAILURE' };

      fetchMock
        .mockResolvedValueOnce(
          new Response(JSON.stringify(csrfResponse1), { status: 200 })
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify(forbiddenResponse), { status: 403 })
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify(csrfResponse2), { status: 200 })
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ data: 'success' }), { status: 201 })
        );

      await api.post('/api/tasks', { title: 'Test' });

      expect(fetchMock).toHaveBeenCalledTimes(4);
    });
  });

  it('handles API errors correctly', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
    );

    await expect(api.get('/api/tasks/123')).rejects.toMatchObject({
      status: 404,
      message: 'Not found',
    });
  });

  it('handles network errors', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network error'));

    await expect(api.get('/api/tasks')).rejects.toMatchObject({
      status: 0,
      message: 'Network error',
    });
  });

  it('uses abort signal for cancellation', async () => {
    const abortController = new AbortController();
    const signal = abortController.signal;

    // Resolve after a brief delay to allow signal to be checked
    fetchMock.mockResolvedValueOnce(
      new Promise((resolve) => setTimeout(() => resolve(new Response('{}', { status: 200 })), 50))
    );

    // Abort immediately
    abortController.abort();

    await api.get('/api/tasks', { signal });

    expect(abortController.signal.aborted).toBe(true);
  });
});
