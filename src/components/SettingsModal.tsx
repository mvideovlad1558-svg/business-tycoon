import { useGameStore } from '../store/gameStore';
import { X } from 'lucide-react';

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const reset = useGameStore((s) => s.resetGame);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 animate-slide-up" onClick={onClose}>
      <div
        className="panel w-full max-w-md p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Настройки</h3>
          <button className="btn-ghost p-1.5 rounded-full" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="space-y-3 text-sm text-slate-300">
          <p className="text-xs text-slate-400">
            Business Tycoon v1.0 — без рекламы и доната. Прогресс сохраняется автоматически.
          </p>
          <button
            className="btn-danger w-full"
            onClick={() => {
              if (confirm('Сбросить весь прогресс? Это действие необратимо.')) {
                void reset();
                onClose();
              }
            }}
          >
            Сбросить прогресс
          </button>
        </div>
      </div>
    </div>
  );
}
