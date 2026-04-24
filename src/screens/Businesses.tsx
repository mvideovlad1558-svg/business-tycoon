import { useGameStore } from '../store/gameStore';
import { BUSINESSES, businessCost, businessIncome } from '../data/businesses';
import { formatMoney, formatTime } from '../lib/format';
import { useEffect, useState } from 'react';
import clsx from 'clsx';

export function Businesses() {
  return (
    <div className="space-y-3 animate-slide-up">
      <h2 className="px-1 text-sm font-bold uppercase tracking-wider text-slate-300">Бизнесы</h2>
      <div className="space-y-2.5">
        {BUSINESSES.map((def) => (
          <BusinessRow key={def.id} id={def.id} />
        ))}
      </div>
    </div>
  );
}

function BusinessRow({ id }: { id: string }) {
  const def = BUSINESSES.find((b) => b.id === id)!;
  const b = useGameStore((s) => s.businesses[id]);
  const money = useGameStore((s) => s.money);
  const buy = useGameStore((s) => s.buyOrUpgradeBusiness);
  const collect = useGameStore((s) => s.collectBusiness);
  const hire = useGameStore((s) => s.hireManager);
  const [, force] = useState(0);

  // re-render every 100ms while a cycle is in progress
  useEffect(() => {
    if (b.cycleStart === 0 || b.level === 0) return;
    const t = setInterval(() => force((n) => n + 1), 120);
    return () => clearInterval(t);
  }, [b.cycleStart, b.level]);

  const cost = businessCost(def, b.level);
  const income = businessIncome(def, Math.max(b.level, 1), 1);
  const cycleMs = def.baseCycleSec * 1000;
  const elapsed = b.cycleStart > 0 ? Date.now() - b.cycleStart : 0;
  const progress = b.level > 0 && b.cycleStart > 0 ? Math.min(1, elapsed / cycleMs) : 0;
  const remainingSec = b.level > 0 && b.cycleStart > 0 ? Math.max(0, (cycleMs - elapsed) / 1000) : def.baseCycleSec;
  const owned = b.level > 0;
  const canBuy = money >= cost;

  return (
    <div className={clsx('panel p-3', !owned && 'opacity-90')}>
      <div className="flex gap-3">
        <button
          onClick={() => owned && collect(id)}
          className={clsx(
            'relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-inner border',
            owned
              ? 'bg-gradient-to-br from-brand-500/20 to-brand-700/10 border-brand-500/40 active:scale-95'
              : 'bg-slate-800/60 border-slate-700 grayscale opacity-60',
          )}
          disabled={!owned}
        >
          <span className="z-10">{def.emoji}</span>
          {owned && b.cycleStart > 0 && (
            <span
              className="absolute inset-0 rounded-2xl bg-brand-500/20 transition-all"
              style={{ clipPath: `inset(${(1 - progress) * 100}% 0 0 0)` }}
            />
          )}
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-slate-100 truncate">{def.name}</h4>
            <span className="chip">ур. {b.level}</span>
            {b.hasManager && <span className="chip text-emerald-300 border-emerald-500/40">👔 Менеджер</span>}
          </div>
          <p className="text-[11px] text-slate-400 line-clamp-1">{def.description}</p>
          <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px]">
            <span className="text-slate-400">
              Доход: <span className="text-emerald-300 font-semibold">{formatMoney(income)}</span>
            </span>
            <span className="text-slate-400">
              Цикл: <span className="text-slate-200 font-semibold">{formatTime(remainingSec)}</span>
            </span>
          </div>
          {b.cycleStart > 0 && (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-brand-400"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => buy(id)}
          disabled={!canBuy}
          className={clsx(canBuy ? 'btn-primary' : 'btn-secondary', 'text-xs')}
        >
          {b.level === 0 ? 'Купить' : 'Улучшить'} • {formatMoney(cost)}
        </button>
        {owned && !b.hasManager && (
          <button
            onClick={() => hire(id)}
            disabled={money < def.managerCost}
            className={clsx(money >= def.managerCost ? 'btn-success' : 'btn-secondary', 'text-xs')}
          >
            Менеджер • {formatMoney(def.managerCost)}
          </button>
        )}
        {owned && b.hasManager && (
          <div className="btn-secondary text-xs cursor-default opacity-80">Авто-сбор активен</div>
        )}
        {!owned && <div className="btn-secondary text-xs cursor-default opacity-50">Менеджер недоступен</div>}
      </div>
    </div>
  );
}
