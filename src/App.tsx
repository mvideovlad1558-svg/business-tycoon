import { useEffect, useState } from 'react';
import { hydrateGame, TICK_INTERVAL_MS, useGameStore } from './store/gameStore';
import { TopBar } from './components/TopBar';
import { TabBar } from './components/TabBar';
import { Dashboard } from './screens/Dashboard';
import { Businesses } from './screens/Businesses';
import { Stocks } from './screens/Stocks';
import { RealEstate } from './screens/RealEstate';
import { Events } from './screens/Events';
import { Achievements } from './screens/Achievements';
import { ToastStack } from './components/ToastStack';
import { Splash } from './components/Splash';

export default function App() {
  const tab = useGameStore((s) => s.tab);
  const hydrated = useGameStore((s) => s.hydrated);
  const tick = useGameStore((s) => s.tick);
  const [bootDone, setBootDone] = useState(false);

  useEffect(() => {
    void hydrateGame();
    const t = setTimeout(() => setBootDone(true), 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const id = window.setInterval(() => tick(), TICK_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [hydrated, tick]);

  if (!hydrated || !bootDone) {
    return <Splash />;
  }

  return (
    <div className="flex h-full max-h-screen flex-col safe-top safe-bottom">
      <TopBar />
      <main className="scroll-area flex-1 px-4 pb-28 pt-3">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'businesses' && <Businesses />}
        {tab === 'stocks' && <Stocks />}
        {tab === 'realestate' && <RealEstate />}
        {tab === 'events' && <Events />}
        {tab === 'achievements' && <Achievements />}
      </main>
      <TabBar />
      <ToastStack />
    </div>
  );
}
