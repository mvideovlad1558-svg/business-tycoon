import { useGameStore } from '../store/gameStore';
import type { Tab } from '../types';
import { LayoutDashboard, Building2, LineChart, Home, Sparkles, Trophy, type LucideIcon } from 'lucide-react';
import clsx from 'clsx';

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Главная', icon: LayoutDashboard },
  { id: 'businesses', label: 'Бизнес', icon: Building2 },
  { id: 'stocks', label: 'Биржа', icon: LineChart },
  { id: 'realestate', label: 'Недвиж.', icon: Home },
  { id: 'events', label: 'События', icon: Sparkles },
  { id: 'achievements', label: 'Награды', icon: Trophy },
];

export function TabBar() {
  const tab = useGameStore((s) => s.tab);
  const setTab = useGameStore((s) => s.setTab);
  return (
    <nav className="fixed inset-x-0 bottom-0 safe-bottom z-30">
      <div className="mx-2 mb-2 panel grid grid-cols-6 gap-0.5 p-1.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={clsx(
                'flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-all',
                active
                  ? 'bg-gradient-to-br from-brand-500/30 to-brand-700/20 text-brand-200 shadow-glow'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              <Icon size={18} />
              <span className="text-[10px] font-medium leading-none">{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
