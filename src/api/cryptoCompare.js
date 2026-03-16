const BASE = 'https://min-api.cryptocompare.com/data/price';
const FETCH_TIMEOUT_MS = 5000;


export async function fetchPrice(symbol, apiKey) {
  const name = String(symbol).trim().toUpperCase();
  if (!name) {
    return { error: 'Symbol is required' };
  }

  const url = `${BASE}?fsym=${encodeURIComponent(name)}&tsyms=USD&api_key=${encodeURIComponent(apiKey || '')}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, { signal: controller.signal });
    const data = await res.json();

    if (data.Response === 'Error' || data.Message) {
      return { error: data.Message || 'Unknown error' };
    }

    const usd = data.USD;
    if (typeof usd !== 'number') {
      return { error: 'Invalid response' };
    }

    return { usd };
  } catch (err) {
    if (err.name === 'AbortError') {
      return { error: 'Request timed out' };
    }
    return { error: err.message || 'Network error' };
  } finally {
    clearTimeout(timeoutId);
  }
}