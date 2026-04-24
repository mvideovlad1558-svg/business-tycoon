import { useGameStore } from '../store/gameStore';
import clsx from 'clsx';

export function ToastStack() {
  const toasts = useGameStore((s) => s.toasts);
  const dismiss = useGameStore((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-40 flex flex-col items-center gap-2 px-4">
      {toasts.slice(-4).map((t) => (
        <button
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={clsx(
            'pointer-events-auto panel max-w-sm w-full text-left text-sm py-2.5 px-3 animate-slide-up',
            t.kind === 'success' && 'border-emerald-500/40 bg-emerald-500/10',
            t.kind === 'warn' && 'border-amber-500/40 bg-amber-500/10',
            t.kind === 'event' && 'border-brand-500/40 bg-brand-500/10',
            t.kind === 'achievement' && 'border-gold-500/40 bg-gold-500/10',
          )}
        >
          {t.message}
        </button>
      ))}
    </div>
  );
}
