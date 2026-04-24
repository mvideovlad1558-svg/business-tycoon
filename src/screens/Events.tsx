import { useGameStore } from '../store/gameStore';

export function Events() {
  const log = useGameStore((s) => s.eventsLog);
  const trigger = useGameStore((s) => s.triggerEvent);

  return (
    <div className="space-y-3 animate-slide-up">
      <section className="panel p-4 flex items-center gap-3">
        <div className="flex-1">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">События</h3>
          <p className="text-xs text-slate-400 mt-1">
            Случайные события появляются автоматически каждые ~90 секунд и влияют на твой капитал и рынок.
          </p>
        </div>
        <button className="btn-primary" onClick={trigger}>
          🎲
        </button>
      </section>

      {log.length === 0 ? (
        <p className="text-center text-sm text-slate-400 mt-10">Лог пуст. Скоро что-то случится...</p>
      ) : (
        <ul className="space-y-2">
          {log.map((e) => (
            <li key={e.id} className="panel p-3 flex gap-3">
              <span className="text-3xl">{e.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{e.title}</span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(e.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{e.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
