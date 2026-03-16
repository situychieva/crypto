import { useState } from 'react';

export function CoinSearch({ isOnline, onAdd }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!isOnline) return;

    const symbol = input.trim().toUpperCase();
    if (!symbol) {
      setError('Enter a symbol');
      return;
    }

    setError('');
    setSearching(true);
    const result = await onAdd(symbol);
    setSearching(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setInput('');
  };

  return (
    <section className="search panel">
      <div className="panel-title">Add Asset</div>
      <div className="search-inner">
        <div className="search-row">
          <input
            type="text"
            placeholder="ENTER SYMBOL — BTC, ETH, DOGE..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            disabled={!isOnline}
            aria-label="Cryptocurrency symbol"
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={!isOnline || searching}
            className="btn-search"
          >
            {searching ? 'Scanning…' : 'Acquire'}
          </button>
        </div>
        {error && <p className="search-error">{error}</p>}
      </div>
    </section>
  );
}