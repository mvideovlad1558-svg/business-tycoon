import { useGameStore } from '../store/gameStore';
import { BUSINESSES } from '../data/businesses';
import { PROPERTIES } from '../data/properties';
import { STOCKS } from '../data/stocks';
import { ACHIEVEMENTS } from '../data/achievements';
import { formatMoney } from '../lib/format';
import {
  computeNetWorthFromState,
  portfolioValue,
  realEstateValue,
  totalIncomePerSec,
  totalRentPerSec,
} from '../lib/derive';

export function Dashboard() {
  const money = useGameStore((s) => s.money);
  const businesses = useGameStore((s) => s.businesses);
  const stocks = useGameStore((s) => s.stocks);
  const properties = useGameStore((s) => s.properties);
  const eventsLog = useGameStore((s) => s.eventsLog);
  const achievementsUnlocked = useGameStore((s) => s.achievementsUnlocked);
  const totalEarned = useGameStore((s) => s.totalEarned);
  const startedAt = useGameStore((s) => s.startedAt);
  const setTab = useGameStore((s) => s.setTab);
  const triggerEvent = useGameStore((s) => s.triggerEvent);

  const ips = totalIncomePerSec(businesses, 1);
  const rps = totalRentPerSec(properties, 1);
  const port = portfolioValue(stocks);
  const re = realEstateValue(properties);
  const nw = computeNetWorthFromState(money, businesses, stocks, properties);
  const ownedBiz = Object.values(businesses).filter((b) => b.level > 0).length;
  const ownedProp = Object.values(properties).filter((p) => p.owned).length;
  const ownedStocks = Object.values(stocks).filter((s) => s.shares > 0).length;
  const days = Math.max(1, Math.floor((Date.now() - startedAt) / 86_400_000));

  return (
    <div className="space-y-4 animate-slide-up">
      <section className="panel p-4">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Чистый капитал" value={formatMoney(nw)} accent />
          <Stat label="Заработано всего" value={formatMoney(totalEarned)} />
          <Stat label="Доход / сек" value={`${formatMoney(ips + rps)}/с`} />
          <Stat label="Дней в игре" value={`${days}`} />
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        <MiniTile
          title="Бизнесы"
          value={`${ownedBiz}/${BUSINESSES.length}`}
          sub={`${formatMoney(ips)}/с`}
          onClick={() => setTab('businesses')}
        />
        <MiniTile
          title="Акции"
          value={`${ownedStocks}/${STOCKS.length}`}
          sub={formatMoney(port)}
          onClick={() => setTab('stocks')}
        />
        <MiniTile
          title="Недвиж."
          value={`${ownedProp}/${PROPERTIES.length}`}
          sub={formatMoney(re)}
          onClick={() => setTab('realestate')}
        />
      </section>

      <section className="panel p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Новости рынка</h3>
          <button className="chip hover:bg-slate-700" onClick={triggerEvent}>
            🎲 Сгенерировать
          </button>
        </div>
        {eventsLog.length === 0 ? (
          <p className="text-sm text-slate-400">Пока спокойно. Скоро что-то случится...</p>
        ) : (
          <ul className="space-y-2">
            {eventsLog.slice(0, 4).map((e) => (
              <li key={e.id} className="flex gap-3 items-start">
                <span className="text-xl">{e.emoji}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">{e.title}</p>
                  <p className="text-xs text-slate-400">{e.description}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Достижения</h3>
          <button className="chip" onClick={() => setTab('achievements')}>
            {achievementsUnlocked.length}/{ACHIEVEMENTS.length}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {ACHIEVEMENTS.slice(0, 8).map((a) => {
            const unlocked = achievementsUnlocked.includes(a.id);
            return (
              <div
                key={a.id}
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${
                  unlocked ? 'bg-gold-500/20 border border-gold-500/40' : 'bg-slate-800/60 border border-slate-700 opacity-50 grayscale'
                }`}
                title={a.title}
              >
                {a.emoji}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className={`stat-value ${accent ? 'text-gold-400 text-xl' : ''}`}>{value}</span>
    </div>
  );
}

function MiniTile({
  title,
  value,
  sub,
  onClick,
}: {
  title: string;
  value: string;
  sub: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="panel flex flex-col items-start p-3 text-left transition-all active:scale-[0.97] hover:border-brand-500/50"
    >
      <span className="text-[10px] uppercase tracking-wider text-slate-400">{title}</span>
      <span className="text-base font-bold text-slate-100">{value}</span>
      <span className="text-xs text-brand-300">{sub}</span>
    </button>
  );
}
