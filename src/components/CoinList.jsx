import { CoinRow } from './CoinRow';

export function CoinList({
  coins,
  isOnline,
  updatingSymbol,
  updatingAll,
  onUpdateOne,
  onUpdateAll,
  onDelete,
}) {
  return (
    <section className="list-section panel">
      <div className="list-header">
        <span className="list-header-title">Tracked Assets</span>
        <button
          type="button"
          onClick={onUpdateAll}
          disabled={!isOnline || updatingAll || coins.length === 0}
          className="btn-update-all"
        >
          {updatingAll ? 'Syncing…' : 'Sync All'}
        </button>
      </div>

      <ul className="coin-list">
        {coins.length === 0 && (
          <li className="empty-state">No assets tracked — acquire a signal above</li>
        )}
        {coins.map(c => (
          <CoinRow
            key={c.symbol}
            symbol={c.symbol}
            usd={c.usd}
            trend={c.trend}
            error={c.error}
            onUpdate={() => onUpdateOne(c.symbol)}
            onDelete={() => onDelete(c.symbol)}
            isUpdating={updatingSymbol === c.symbol}
          />
        ))}
      </ul>
    </section>
  );
}