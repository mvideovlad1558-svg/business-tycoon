import { useGameStore } from '../store/gameStore';
import { PROPERTIES } from '../data/properties';
import { formatMoney } from '../lib/format';
import clsx from 'clsx';

export function RealEstate() {
  const money = useGameStore((s) => s.money);
  const properties = useGameStore((s) => s.properties);
  const buy = useGameStore((s) => s.buyProperty);
  const sell = useGameStore((s) => s.sellProperty);

  const owned = PROPERTIES.filter((p) => properties[p.id]?.owned);
  const totalRent = owned.reduce((acc, p) => acc + p.baseRent, 0);
  const totalValue = owned.reduce((acc, p) => acc + (properties[p.id]?.currentValue ?? 0), 0);

  return (
    <div className="space-y-3 animate-slide-up">
      <section className="panel p-4 grid grid-cols-3 gap-3">
        <div className="stat">
          <span className="stat-label">Объекты</span>
          <span className="stat-value">
            {owned.length}/{PROPERTIES.length}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Стоимость</span>
          <span className="stat-value tabular-nums">{formatMoney(totalValue)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Аренда / мин</span>
          <span className="stat-value tabular-nums text-emerald-400">{formatMoney(totalRent)}</span>
        </div>
      </section>

      <h2 className="px-1 text-sm font-bold uppercase tracking-wider text-slate-300">Недвижимость</h2>
      <div className="space-y-2">
        {PROPERTIES.map((def) => {
          const p = properties[def.id];
          if (!p) return null;
          const ownedNow = p.owned;
          const price = ownedNow ? p.currentValue : p.currentValue;
          const canBuy = money >= price;
          const profit = ownedNow ? p.currentValue - p.purchasePrice : 0;
          return (
            <div key={def.id} className={clsx('panel p-3 flex gap-3', !ownedNow && 'opacity-95')}>
              <div
                className={clsx(
                  'flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl border',
                  ownedNow
                    ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-700/10 border-emerald-500/40'
                    : 'bg-slate-800/60 border-slate-700',
                )}
              >
                {def.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold truncate">{def.name}</h4>
                  <span className="chip">{def.city}</span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-1">{def.description}</p>
                <div className="mt-1.5 grid grid-cols-2 gap-x-3 text-[11px]">
                  <span className="text-slate-400">
                    Цена: <span className="font-semibold text-slate-100">{formatMoney(price)}</span>
                  </span>
                  <span className="text-slate-400">
                    Аренда: <span className="font-semibold text-emerald-300">{formatMoney(def.baseRent)}/мин</span>
                  </span>
                </div>
                {ownedNow && (
                  <div className="text-[11px] text-slate-400">
                    P/L:{' '}
                    <span className={clsx('font-semibold', profit >= 0 ? 'text-emerald-300' : 'text-rose-400')}>
                      {formatMoney(profit)}
                    </span>
                  </div>
                )}
                <div className="mt-2 flex gap-2">
                  {!ownedNow ? (
                    <button
                      onClick={() => buy(def.id)}
                      disabled={!canBuy}
                      className={clsx(canBuy ? 'btn-primary' : 'btn-secondary', 'text-xs flex-1')}
                    >
                      Купить
                    </button>
                  ) : (
                    <button onClick={() => sell(def.id)} className="btn-danger text-xs flex-1">
                      Продать за {formatMoney(p.currentValue)}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
