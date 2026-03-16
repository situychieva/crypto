import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPrice } from './cryptoCompare';

const ORIGINAL_FETCH = global.fetch;

describe('fetchPrice', () => {
  beforeEach(() => {
    vi.useRealTimers();
    global.fetch = ORIGINAL_FETCH;
  });

  it('returns error when symbol is empty', async () => {
    const result = await fetchPrice('', 'KEY');
    expect(result).toEqual({ error: 'Symbol is required' });
  });

  it('calls CryptoCompare and returns usd on success', async () => {
    const mockJson = vi.fn().mockResolvedValue({ USD: 12345 });
    global.fetch = vi.fn().mockResolvedValue({ json: mockJson });

    const result = await fetchPrice('btc', 'API_KEY_123');

    expect(global.fetch).toHaveBeenCalledOnce();
    const url = global.fetch.mock.calls[0][0];
    expect(url).toContain('fsym=BTC');
    expect(url).toContain('tsyms=USD');
    expect(url).toContain('API_KEY_123');
    expect(result).toEqual({ usd: 12345 });
  });

  it('returns error when API responds with error', async () => {
    const mockJson = vi.fn().mockResolvedValue({
      Response: 'Error',
      Message: 'Bad symbol',
    });
    global.fetch = vi.fn().mockResolvedValue({ json: mockJson });

    const result = await fetchPrice('BAD', 'KEY');
    expect(result).toEqual({ error: 'Bad symbol' });
  });

  it('returns timeout error when request aborts', async () => {
    // Use fake timers so the setTimeout inside fetchPrice can be controlled
    vi.useFakeTimers();

    const abortError = new Error('Aborted');
    abortError.name = 'AbortError';
    global.fetch = vi.fn().mockImplementation(
      () =>
        new Promise((_, reject) => {
          // Reject with abort error when the timeout fires
          setTimeout(() => reject(abortError), 5000);
        }),
    );

    const promise = fetchPrice('BTC', 'KEY');

    // Fast-forward all timers so timeout + fetch both fire
    vi.runAllTimers();

    const result = await promise;
    expect(result).toEqual({ error: 'Request timed out' });
  });
});

