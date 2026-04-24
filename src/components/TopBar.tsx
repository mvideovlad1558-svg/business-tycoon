import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatMoney } from '../lib/format';
import { computeNetWorthFromState } from '../lib/derive';
import { Settings } from 'lucide-react';
import { SettingsModal } from './SettingsModal';

export function TopBar() {
  const money = useGameStore((s) => s.money);
  const businesses = useGameStore((s) => s.businesses);
  const stocks = useGameStore((s) => s.stocks);
  const properties = useGameStore((s) => s.properties);
  const [open, setOpen] = useState(false);
  const lastMoney = useRef(money);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (money > lastMoney.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 350);
      lastMoney.current = money;
      return () => clearTimeout(t);
    }
    lastMoney.current = money;
  }, [money]);

  const netWorth = computeNetWorthFromState(money, businesses, stocks, properties);

  return (
    <>
      <header className="px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-3 min-w-0">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">Капитал</span>
            <span className={`text-2xl font-extrabold text-gold-400 truncate ${flash ? 'money-flash' : ''}`}>
              {formatMoney(money)}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">Net Worth</span>
            <span className="text-base font-bold text-slate-200 truncate">{formatMoney(netWorth)}</span>
          </div>
        </div>
        <button className="btn-ghost p-2 rounded-full" onClick={() => setOpen(true)} aria-label="Settings">
          <Settings size={20} />
        </button>
      </header>
      {open && <SettingsModal onClose={() => setOpen(false)} />}
    </>
  );
}
