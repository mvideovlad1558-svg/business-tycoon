import { ACHIEVEMENTS } from '../data/achievements';
import { useGameStore } from '../store/gameStore';
import { formatMoney } from '../lib/format';
import clsx from 'clsx';

export function Achievements() {
  const unlocked = useGameStore((s) => s.achievementsUnlocked);
  return (
    <div className="space-y-3 animate-slide-up">
      <section className="panel p-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Достижения</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Открыто {unlocked.length} из {ACHIEVEMENTS.length}
          </p>
        </div>
        <div className="text-3xl">🏆</div>
      </section>
      <div className="grid grid-cols-2 gap-2.5">
        {ACHIEVEMENTS.map((a) => {
          const got = unlocked.includes(a.id);
          return (
            <div
              key={a.id}
              className={clsx(
                'panel p-3 flex flex-col gap-1',
                got ? 'border-gold-500/40 bg-gold-500/5' : 'opacity-60 grayscale',
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{a.emoji}</span>
                <span className="font-bold text-sm leading-tight">{a.title}</span>
              </div>
              <p className="text-[11px] text-slate-400">{a.description}</p>
              <span className={clsx('chip self-start', got && 'border-gold-500/40 text-gold-300')}>
                +{formatMoney(a.reward)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
