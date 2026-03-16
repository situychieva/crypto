import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useCoins } from './hooks/useCoins';
import { CoinSearch } from './components/CoinSearch';
import { CoinList } from './components/CoinList';

export default function App() {
  const isOnline = useOnlineStatus();
  const {
    coins,
    updatingSymbol,
    updatingAll,
    addCoin,
    updateOne,
    updateAll,
    deleteCoin,
  } = useCoins(isOnline);

  return (
    <div className="app">
      <header className="header">
        <div>
          <div className="header-label">Mission Control</div>
          <h1>Crypto Tracker</h1>
        </div>
        <div className="header-meta">
          <div className="header-label">Signal</div>
          <p className="online-status">
            <span className={`online-dot${isOnline ? '' : ' offline'}`} />
            {isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
      </header>

      <CoinSearch isOnline={isOnline} onAdd={addCoin} />

      <CoinList
        coins={coins}
        isOnline={isOnline}
        updatingSymbol={updatingSymbol}
        updatingAll={updatingAll}
        onUpdateOne={updateOne}
        onUpdateAll={updateAll}
        onDelete={deleteCoin}
      />
    </div>
  );
}