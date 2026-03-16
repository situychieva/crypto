// I could refactor this as a utility function in the utils folder, but I'm not sure if it's worth the extra complexity.
function formatPrice(usd) {
  if (usd == null) return '—';
  if (usd >= 1) {
    return usd.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  if (usd >= 0.01) return usd.toFixed(4);
  return usd.toFixed(6);
}

export function CoinRow({ symbol, usd, trend, error, onUpdate, onDelete, isUpdating }) {
  return (
    <li className="coin-row">
      <span className="coin-symbol">{symbol}</span>

      <span className="coin-price">
        {trend === 'up' && (
          <span className="trend up" aria-label="price up">▲</span>
        )}
        {trend === 'down' && (
          <span className="trend down" aria-label="price down">▼</span>
        )}
        {trend === null && usd != null && !error && (
          <span className="trend neutral" aria-hidden>·</span>
        )}
        {error
          ? <span className="coin-error" title={error}>⚠ stale</span>
          : `$${formatPrice(usd)}`
        }
      </span>

      <div className="coin-actions">
        <button
          type="button"
          onClick={onUpdate}
          disabled={isUpdating}
          className="btn-update"
        >
          Update
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="btn-delete"
        >
          Delete
        </button>
      </div>
    </li>
  );
}