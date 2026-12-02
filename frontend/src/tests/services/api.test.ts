import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api } from '../../services/api';
import { resetCsrfToken } from '../../services/api';

const originalFetch = global.fetch;

describe('API Service', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    resetCsrfToken();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    global.fetch = originalFetch;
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

    it('retries once with refreshed CSRF token on 403 CSRF_FAILURE', async () => {
      const csrfResponse1 = { csrfToken: 'token1' };
      const forbiddenResponse = { error: 'Forbidden', code: 'CSRF_FAILURE' };
      const csrfResponse2 = { csrfToken: 'token2' };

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

      // Should have called: get csrf token -> refresh csrf token -> GET new token -> POST
      expect(fetchMock).toHaveBeenCalledTimes(4);
    });
  });

  it('handles API errors correctly', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
    );

    try {
      await api.get('/api/tasks/123');
      expect.fail('Should have thrown');
    } catch (error) {
      expect(error.status).toBe(404);
      expect(error.message).toBe('Not found');
    }
  });

  it('propagates network errors', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(api.get('/api/tasks')).rejects.toThrow('Failed to fetch');
  });

  it('uses abort signal for cancellation', async () => {
    const abortController = new AbortController();
    const signal = abortController.signal;

    fetchMock.mockImplementationOnce(
      () => new Promise((_resolve, reject) => {
        abortController.abort();
        reject(new DOMException('Aborted', 'AbortError'));
      })
    );

    await expect(api.get('/api/tasks', { signal })).rejects.toThrow('Aborted');
    expect(abortController.signal.aborted).toBe(true);
  });
});
