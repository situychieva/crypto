import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { useCoins } from './useCoins';
import * as api from '../api/cryptoCompare';

describe('useCoins', () => {
  const originalEnv = import.meta.env;

  beforeEach(() => {
    // Ensure the hook has a stable API key for tests
    // eslint-disable-next-line no-global-assign
    import.meta.env = { ...import.meta.env, VITE_CRYPTOCOMPARE_API_KEY: 'TEST_KEY' };
  });

  afterEach(() => {
    // eslint-disable-next-line no-global-assign
    import.meta.env = originalEnv;
    vi.resetAllMocks();
    vi.useRealTimers();
  });

  it('starts with a default DOGE coin', () => {
    const { result } = renderHook(() => useCoins(true));
    expect(result.current.coins).toEqual([
      { symbol: 'DOGE', usd: null, trend: null, error: null },
    ]);
  });

  it('addCoin adds a new coin when API succeeds', async () => {
    vi.spyOn(api, 'fetchPrice').mockResolvedValue({ usd: 100 });

    const { result } = renderHook(() => useCoins(true));

    await act(async () => {
      const res = await result.current.addCoin('BTC');
      expect(res).toEqual({});
    });

    const symbols = result.current.coins.map((c) => c.symbol);
    expect(symbols).toContain('BTC');
  });

  it('addCoin returns error when API fails', async () => {
    vi.spyOn(api, 'fetchPrice').mockResolvedValue({ error: 'Bad symbol' });

    const { result } = renderHook(() => useCoins(true));

    await act(async () => {
      const res = await result.current.addCoin('BAD');
      expect(res).toEqual({ error: 'Bad symbol' });
    });

    const symbols = result.current.coins.map((c) => c.symbol);
    expect(symbols).not.toContain('BAD');
  });

  it('updateOne updates an existing coin price and sets trend', async () => {
    // First call: initial effect (no trend)
    // Second call: manual update (with trend detection)
    const fetchMock = vi
      .spyOn(api, 'fetchPrice')
      .mockResolvedValueOnce({ usd: 10 })
      .mockResolvedValueOnce({ usd: 20 });

    const { result } = renderHook(() => useCoins(true));

    // Let initial effect run for DOGE
    await act(async () => {
      // Wait a tick for the async effect to finish
      await Promise.resolve();
    });
    expect(fetchMock).toHaveBeenCalled();

    const before = result.current.coins.find((c) => c.symbol === 'DOGE');
    expect(before.usd).toBe(10);
    expect(before.trend).toBeNull();

    await act(async () => {
      await result.current.updateOne('DOGE');
    });

    const after = result.current.coins.find((c) => c.symbol === 'DOGE');
    expect(after.usd).toBe(20);
    expect(after.trend).toBe('up');
  });

  it('deleteCoin removes a coin', async () => {
    vi.spyOn(api, 'fetchPrice').mockResolvedValue({ usd: 100 });

    const { result } = renderHook(() => useCoins(true));

    await act(async () => {
      await result.current.addCoin('ETH');
    });
    let symbols = result.current.coins.map((c) => c.symbol);
    expect(symbols).toContain('ETH');

    act(() => {
      result.current.deleteCoin('ETH');
    });
    symbols = result.current.coins.map((c) => c.symbol);
    expect(symbols).not.toContain('ETH');
  });
});

