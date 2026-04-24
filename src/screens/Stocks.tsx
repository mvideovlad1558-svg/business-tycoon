import { useState } from 'react';
import { STOCKS } from '../data/stocks';
import { useGameStore } from '../store/gameStore';
import { formatMoney, formatPercent } from '../lib/format';
import { TrendingDown, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

export function Stocks() {
  const stocks = useGameStore((s) => s.stocks);
  const money = useGameStore((s) => s.money);
  const buy = useGameStore((s) => s.buyStock);
  const sell = useGameStore((s) => s.sellStock);
  const [selected, setSelected] = useState<string | null>(null);

  const portfolio = STOCKS.reduce((acc, def) => acc + (stocks[def.id]?.shares ?? 0) * (stocks[def.id]?.price ?? 0), 0);
  const cost = STOCKS.reduce((acc, def) => acc + (stocks[def.id]?.avgBuyPrice ?? 0) * (stocks[def.id]?.shares ?? 0), 0);
  const pl = portfolio - cost;

  return (
    <div className="space-y-3 animate-slide-up">
      <section className="panel p-4 grid grid-cols-3 gap-3">
        <Stat label="Кэш" value={formatMoney(money)} />
        <Stat label="Портфель" value={formatMoney(portfolio)} />
        <Stat
          label="P/L"
          value={formatMoney(pl)}
          color={pl >= 0 ? 'text-emerald-400' : 'text-rose-400'}
        />
      </section>
      <h2 className="px-1 text-sm font-bold uppercase tracking-wider text-slate-300">Биржа</h2>
      <div className="space-y-2">
        {STOCKS.map((def) => {
          const st = stocks[def.id];
          if (!st) return null;
          const change = st.history.length >= 2
            ? (st.price - st.history[0]) / st.history[0]
            : 0;
          return (
            <button
              key={def.id}
              onClick={() => setSelected(def.id)}
              className="panel w-full p-3 text-left active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800/60 border border-slate-700 text-2xl">
                  {def.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{def.ticker}</span>
                    <span className="text-[10px] text-slate-400 uppercase">{def.sector}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{def.name}</div>
                </div>
                <div className="flex items-center gap-3">
                  <Spark history={st.history} />
                  <div className="flex flex-col items-end">
                    <span className="font-bold tabular-nums">{formatMoney(st.price)}</span>
                    <span
                      className={clsx(
                        'text-xs font-semibold flex items-center gap-0.5',
                        change >= 0 ? 'text-emerald-400' : 'text-rose-400',
                      )}
                    >
                      {change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {formatPercent(change)}
                    </span>
                  </div>
                </div>
              </div>
              {st.shares > 0 && (
                <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-800/40 px-2 py-1 text-[11px]">
                  <span className="text-slate-400">
                    Позиция: <span className="text-slate-200 font-semibold">{st.shares.toFixed(2)}</span> @{' '}
                    <span className="text-slate-200">{formatMoney(st.avgBuyPrice)}</span>
                  </span>
                  <span className="text-emerald-300 font-semibold">{formatMoney(st.price * st.shares)}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
      {selected && (
        <TradeModal
          id={selected}
          money={money}
          onClose={() => setSelected(null)}
          onBuy={(n) => buy(selected, n)}
          onSell={(n) => sell(selected, n)}
        />
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className={clsx('stat-value tabular-nums', color)}>{value}</span>
    </div>
  );
}

function Spark({ history }: { history: number[] }) {
  const w = 70;
  const h = 26;
  const min = Math.min(...history);
  const max = Math.max(...history);
  const range = max - min || 1;
  const last = history[history.length - 1];
  const first = history[0];
  const up = last >= first;
  const points = history
    .map((v, i) => {
      const x = (i / (history.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline
        points={points}
        fill="none"
        stroke={up ? '#34d399' : '#fb7185'}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TradeModal({
  id,
  money,
  onClose,
  onBuy,
  onSell,
}: {
  id: string;
  money: number;
  onClose: () => void;
  onBuy: (n: number) => void;
  onSell: (n: number) => void;
}) {
  const def = STOCKS.find((d) => d.id === id)!;
  const st = useGameStore((s) => s.stocks[id]);
  const [shares, setShares] = useState<number>(1);
  const total = st.price * shares;
  const canBuy = money >= total && shares > 0;
  const canSell = st.shares >= shares && shares > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="panel w-full max-w-md p-5 space-y-4 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-800/60 border border-slate-700 text-3xl">
            {def.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <h3 className="text-lg font-bold">{def.ticker}</h3>
              <span className="text-xs text-slate-400">{def.name}</span>
            </div>
            <p className="text-2xl font-extrabold tabular-nums">{formatMoney(st.price)}</p>
          </div>
        </div>

        <BigSpark history={st.history} />

        <div className="grid grid-cols-2 gap-2 text-xs">
          <Stat2 label="Кэш" value={formatMoney(money)} />
          <Stat2 label="Позиция" value={`${st.shares.toFixed(2)} шт.`} />
          <Stat2 label="Средняя" value={formatMoney(st.avgBuyPrice)} />
          <Stat2 label="Стоимость позиции" value={formatMoney(st.price * st.shares)} />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Кол-во:</span>
          <div className="flex flex-1 items-center gap-1">
            {[1, 5, 10, 100].map((n) => (
              <button
                key={n}
                onClick={() => setShares(n)}
                className={clsx('chip', shares === n && 'bg-brand-500/20 border-brand-500/50 text-brand-200')}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setShares(Math.floor(money / st.price))}
              className="chip"
            >
              MAX
            </button>
            <input
              type="number"
              min={1}
              value={shares}
              onChange={(e) => setShares(Math.max(0, parseFloat(e.target.value) || 0))}
              className="ml-auto w-20 rounded-lg bg-slate-800 border border-slate-700 px-2 py-1 text-right text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">К оплате:</span>
          <span className="font-bold tabular-nums">{formatMoney(total)}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            disabled={!canBuy}
            onClick={() => onBuy(shares)}
            className={clsx(canBuy ? 'btn-success' : 'btn-secondary')}
          >
            Купить
          </button>
          <button
            disabled={!canSell}
            onClick={() => onSell(shares)}
            className={clsx(canSell ? 'btn-danger' : 'btn-secondary')}
          >
            Продать
          </button>
        </div>
        <button className="btn-ghost w-full" onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  );
}

function Stat2({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-800/50 px-2.5 py-1.5">
      <div className="stat-label text-[9px]">{label}</div>
      <div className="text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function BigSpark({ history }: { history: number[] }) {
  const w = 360;
  const h = 100;
  const min = Math.min(...history);
  const max = Math.max(...history);
  const range = max - min || 1;
  const last = history[history.length - 1];
  const first = history[0];
  const up = last >= first;
  const points = history
    .map((v, i) => {
      const x = (i / (history.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const fillPoints = `0,${h} ${points} ${w},${h}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24">
      <defs>
        <linearGradient id={`g-${up}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={up ? '#34d399' : '#fb7185'} stopOpacity="0.4" />
          <stop offset="100%" stopColor={up ? '#34d399' : '#fb7185'} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={fillPoints} fill={`url(#g-${up})`} />
      <polyline
        points={points}
        fill="none"
        stroke={up ? '#34d399' : '#fb7185'}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
