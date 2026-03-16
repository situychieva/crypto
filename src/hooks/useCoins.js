import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchPrice } from '../api/cryptoCompare';

const API_KEY = import.meta.env.VITE_CRYPTOCOMPARE_API_KEY || '';
const POLL_INTERVAL_MS = 10000;

export function useCoins(isOnline) {
  const [coins, setCoins] = useState(() => [
    { symbol: 'DOGE', usd: null, trend: null, error: null },
  ]);
  const [updatingSymbol, setUpdatingSymbol] = useState(null);
  const [updatingAll, setUpdatingAll] = useState(false);
  const coinsRef = useRef(coins);
  coinsRef.current = coins;

  const updateCoinPrice = useCallback(async (symbol, showTrend = true) => {
    const result = await fetchPrice(symbol, API_KEY);

    if (result.error) {
      setCoins(prev =>
        prev.map(c =>
          c.symbol !== symbol ? c : { ...c, error: result.error, trend: null }
        )
      );
      return { error: result.error };
    }

    setCoins(prev =>
      prev.map(c => {
        if (c.symbol !== symbol) return c;
        const trend =
          showTrend && c.usd != null && result.usd !== c.usd
            ? result.usd > c.usd
              ? 'up'
              : 'down'
            : null;
        return { ...c, usd: result.usd, trend, error: null };
      })
    );
    return {};
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      for (const c of coinsRef.current) {
        if (cancelled) return;
        await updateCoinPrice(c.symbol, false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isOnline) return;
    const id = setInterval(async () => {
      if (updatingAll) return;
      for (const c of coinsRef.current) {
        await updateCoinPrice(c.symbol, true);
      }
    }, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [isOnline, updatingAll, updateCoinPrice]);

  const addCoin = useCallback(
    async (symbol) => {
      if (coinsRef.current.some(c => c.symbol === symbol)) {
        return { error: `${symbol} is already in your list` };
      }
      const result = await fetchPrice(symbol, API_KEY);
      if (result.error) return { error: result.error };

      setCoins(prev => {
        if (prev.some(c => c.symbol === symbol)) return prev;
        return [...prev, { symbol, usd: result.usd, trend: null, error: null }];
      });
      return {};
    },
    []
  );

  const updateOne = useCallback(async (symbol) => {
    setUpdatingSymbol(symbol);
    await updateCoinPrice(symbol, true);
    setUpdatingSymbol(null);
  }, [updateCoinPrice]);

  const updateAll = useCallback(async () => {
    setUpdatingAll(true);
    const snapshot = coinsRef.current;
    for (const c of snapshot) {
      await updateCoinPrice(c.symbol, true);
    }
    setUpdatingAll(false);
  }, [updateCoinPrice]);

  const deleteCoin = useCallback((symbol) => {
    setCoins(prev => prev.filter(c => c.symbol !== symbol));
  }, []);

  return {
    coins,
    updatingSymbol,
    updatingAll,
    addCoin,
    updateOne,
    updateAll,
    deleteCoin,
  };
}