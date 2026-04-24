import { create } from 'zustand';
import { BUSINESSES, businessCost } from '../data/businesses';
import { STOCKS } from '../data/stocks';
import { PROPERTIES } from '../data/properties';
import { ACHIEVEMENTS } from '../data/achievements';
import { EVENTS } from '../data/events';
import type {
  BusinessState,
  GameEvent,
  GameSnapshot,
  PropertyState,
  StockState,
  Tab,
} from '../types';
import { writeSave, loadSave, clearSave } from '../lib/storage';

const STARTING_MONEY = 100;
const TICK_MS = 200;
const STOCK_HISTORY_LEN = 60;
const RENT_INTERVAL_MS = 60_000;
const EVENT_INTERVAL_MS = 90_000;
const SAVE_INTERVAL_MS = 5_000;

interface SnapshotData {
  money: number;
  totalEarned: number;
  startedAt: number;
  lastSeenAt: number;
  lastRentAt: number;
  lastEventAt: number;
  businesses: Record<string, BusinessState>;
  stocks: Record<string, StockState>;
  properties: Record<string, PropertyState>;
  achievementsUnlocked: string[];
  eventsLog: GameEvent[];
  globalIncomeMult: number;
  prestige: number;
}

interface GameStore extends SnapshotData {
  hydrated: boolean;
  tab: Tab;
  toasts: Toast[];
  setTab: (t: Tab) => void;
  // Tick
  tick: () => void;
  // Businesses
  buyOrUpgradeBusiness: (id: string) => void;
  collectBusiness: (id: string) => void;
  hireManager: (id: string) => void;
  // Stocks
  buyStock: (id: string, shares: number) => void;
  sellStock: (id: string, shares: number) => void;
  // Properties
  buyProperty: (id: string) => void;
  sellProperty: (id: string) => void;
  // Events
  triggerEvent: () => void;
  // Reset
  resetGame: () => Promise<void>;
  // Snapshot
  computeSnapshot: () => GameSnapshot;
  // Internal
  pushToast: (msg: string, kind?: ToastKind) => void;
  dismissToast: (id: number) => void;
}

export type ToastKind = 'info' | 'success' | 'warn' | 'event' | 'achievement';
export interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

function initialBusinessState(): Record<string, BusinessState> {
  const out: Record<string, BusinessState> = {};
  for (const b of BUSINESSES) {
    out[b.id] = { id: b.id, level: 0, hasManager: false, cycleStart: 0 };
  }
  return out;
}

function initialStockState(): Record<string, StockState> {
  const out: Record<string, StockState> = {};
  for (const s of STOCKS) {
    out[s.id] = {
      id: s.id,
      price: s.basePrice,
      history: Array.from({ length: STOCK_HISTORY_LEN }, () => s.basePrice),
      shares: 0,
      avgBuyPrice: 0,
    };
  }
  return out;
}

function initialPropertyState(): Record<string, PropertyState> {
  const out: Record<string, PropertyState> = {};
  for (const p of PROPERTIES) {
    out[p.id] = { id: p.id, owned: false, currentValue: p.basePrice, purchasePrice: 0 };
  }
  return out;
}

function freshSnapshot(): SnapshotData {
  const now = Date.now();
  return {
    money: STARTING_MONEY,
    totalEarned: 0,
    startedAt: now,
    lastSeenAt: now,
    lastRentAt: now,
    lastEventAt: now,
    businesses: initialBusinessState(),
    stocks: initialStockState(),
    properties: initialPropertyState(),
    achievementsUnlocked: [],
    eventsLog: [],
    globalIncomeMult: 1,
    prestige: 0,
  };
}

let toastIdSeq = 1;
let lastSaveAt = 0;

export const useGameStore = create<GameStore>((set, get) => ({
  ...freshSnapshot(),
  hydrated: false,
  tab: 'dashboard',
  toasts: [],

  setTab: (t) => set({ tab: t }),

  pushToast: (message, kind = 'info') => {
    const id = toastIdSeq++;
    set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }));
    setTimeout(() => get().dismissToast(id), 3500);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  tick: () => {
    const state = get();
    const now = Date.now();
    let money = state.money;
    let totalEarned = state.totalEarned;

    // Businesses
    const businesses = { ...state.businesses };
    for (const def of BUSINESSES) {
      const b = businesses[def.id];
      if (!b || b.level <= 0) continue;
      if (b.cycleStart === 0 && b.hasManager) {
        businesses[def.id] = { ...b, cycleStart: now };
      } else if (b.cycleStart > 0) {
        const cycleMs = def.baseCycleSec * 1000;
        if (now - b.cycleStart >= cycleMs) {
          const income = def.baseIncome * b.level * state.globalIncomeMult;
          money += income;
          totalEarned += income;
          businesses[def.id] = { ...b, cycleStart: b.hasManager ? now : 0 };
        }
      }
    }

    // Stocks (random walk)
    const stocks = { ...state.stocks };
    for (const def of STOCKS) {
      const st = stocks[def.id];
      if (!st) continue;
      const z = randn();
      const factor = 1 + def.drift + def.volatility * z * 0.15;
      let next = Math.max(0.5, st.price * factor);
      // mean reversion
      const target = def.basePrice * (1 + def.drift * 200);
      next = next + (target - next) * 0.0008;
      const history = st.history.length >= STOCK_HISTORY_LEN
        ? [...st.history.slice(1), next]
        : [...st.history, next];
      stocks[def.id] = { ...st, price: next, history };
    }

    // Property appreciation
    const properties = { ...state.properties };
    for (const def of PROPERTIES) {
      const p = properties[def.id];
      if (!p?.owned) continue;
      const next = p.currentValue * (1 + def.appreciation * 0.05 + (Math.random() - 0.5) * 0.0008);
      properties[def.id] = { ...p, currentValue: Math.max(def.basePrice * 0.5, next) };
    }

    // Rent collection (every 60s)
    let lastRentAt = state.lastRentAt;
    if (now - lastRentAt >= RENT_INTERVAL_MS) {
      const intervals = Math.floor((now - lastRentAt) / RENT_INTERVAL_MS);
      for (const def of PROPERTIES) {
        const p = properties[def.id];
        if (!p?.owned) continue;
        const rent = def.baseRent * intervals * state.globalIncomeMult;
        money += rent;
        totalEarned += rent;
      }
      lastRentAt = lastRentAt + intervals * RENT_INTERVAL_MS;
    }

    // Random event scheduling
    let lastEventAt = state.lastEventAt;
    let eventsLog = state.eventsLog;
    if (now - lastEventAt >= EVENT_INTERVAL_MS) {
      const result = rollEvent(money, stocks);
      money = result.newMoney;
      Object.assign(stocks, result.stockUpdates);
      eventsLog = [result.event, ...eventsLog].slice(0, 30);
      lastEventAt = now;
      get().pushToast(`${result.event.emoji} ${result.event.title}`, 'event');
    }

    // Achievements
    const snap: GameSnapshot = {
      money,
      netWorth: computeNetWorth(money, businesses, stocks, properties),
      totalEarned,
      businesses,
      stocks,
      properties,
      achievementsUnlocked: state.achievementsUnlocked,
      startedAt: state.startedAt,
    };
    let achievementsUnlocked = state.achievementsUnlocked;
    let bonus = 0;
    for (const ach of ACHIEVEMENTS) {
      if (!achievementsUnlocked.includes(ach.id) && ach.condition(snap)) {
        achievementsUnlocked = [...achievementsUnlocked, ach.id];
        bonus += ach.reward;
        get().pushToast(`${ach.emoji} ${ach.title} +${ach.reward}$`, 'achievement');
      }
    }
    if (bonus) {
      money += bonus;
      totalEarned += bonus;
    }

    set({
      money,
      totalEarned,
      businesses,
      stocks,
      properties,
      achievementsUnlocked,
      eventsLog,
      lastRentAt,
      lastEventAt,
      lastSeenAt: now,
    });

    if (now - lastSaveAt > SAVE_INTERVAL_MS) {
      lastSaveAt = now;
      void persist(get());
    }
  },

  buyOrUpgradeBusiness: (id) => {
    const def = BUSINESSES.find((b) => b.id === id);
    if (!def) return;
    const state = get();
    const cur = state.businesses[id];
    const cost = businessCost(def, cur.level);
    if (state.money < cost) {
      get().pushToast('Недостаточно средств', 'warn');
      return;
    }
    set({
      money: state.money - cost,
      businesses: {
        ...state.businesses,
        [id]: { ...cur, level: cur.level + 1 },
      },
    });
    get().pushToast(cur.level === 0 ? `Куплено: ${def.name}` : `+${1} уровень: ${def.name}`, 'success');
    void persist(get());
  },

  collectBusiness: (id) => {
    const def = BUSINESSES.find((b) => b.id === id);
    if (!def) return;
    const state = get();
    const cur = state.businesses[id];
    if (!cur || cur.level <= 0) return;
    if (cur.hasManager) {
      // managed — already auto-collecting, treat as start cycle if idle
      if (cur.cycleStart === 0) {
        set({
          businesses: { ...state.businesses, [id]: { ...cur, cycleStart: Date.now() } },
        });
      }
      return;
    }
    if (cur.cycleStart === 0) {
      set({
        businesses: { ...state.businesses, [id]: { ...cur, cycleStart: Date.now() } },
      });
    }
  },

  hireManager: (id) => {
    const def = BUSINESSES.find((b) => b.id === id);
    if (!def) return;
    const state = get();
    const cur = state.businesses[id];
    if (cur.hasManager) return;
    if (cur.level <= 0) {
      get().pushToast('Сначала купи бизнес', 'warn');
      return;
    }
    if (state.money < def.managerCost) {
      get().pushToast('Не хватает на менеджера', 'warn');
      return;
    }
    set({
      money: state.money - def.managerCost,
      businesses: { ...state.businesses, [id]: { ...cur, hasManager: true, cycleStart: Date.now() } },
    });
    get().pushToast(`Менеджер нанят: ${def.name}`, 'success');
    void persist(get());
  },

  buyStock: (id, shares) => {
    if (shares <= 0) return;
    const state = get();
    const st = state.stocks[id];
    if (!st) return;
    const total = st.price * shares;
    if (state.money < total) {
      get().pushToast('Не хватает на покупку акций', 'warn');
      return;
    }
    const newShares = st.shares + shares;
    const newAvg = (st.avgBuyPrice * st.shares + st.price * shares) / newShares;
    set({
      money: state.money - total,
      stocks: { ...state.stocks, [id]: { ...st, shares: newShares, avgBuyPrice: newAvg } },
    });
    void persist(get());
  },

  sellStock: (id, shares) => {
    if (shares <= 0) return;
    const state = get();
    const st = state.stocks[id];
    if (!st || st.shares <= 0) return;
    const sellShares = Math.min(shares, st.shares);
    const total = st.price * sellShares;
    set({
      money: state.money + total,
      totalEarned: state.totalEarned + Math.max(0, total - st.avgBuyPrice * sellShares),
      stocks: {
        ...state.stocks,
        [id]: {
          ...st,
          shares: st.shares - sellShares,
          avgBuyPrice: st.shares - sellShares <= 0 ? 0 : st.avgBuyPrice,
        },
      },
    });
    void persist(get());
  },

  buyProperty: (id) => {
    const def = PROPERTIES.find((p) => p.id === id);
    if (!def) return;
    const state = get();
    const p = state.properties[id];
    if (!p || p.owned) return;
    if (state.money < p.currentValue) {
      get().pushToast('Не хватает на недвижимость', 'warn');
      return;
    }
    set({
      money: state.money - p.currentValue,
      properties: {
        ...state.properties,
        [id]: { ...p, owned: true, purchasePrice: p.currentValue },
      },
    });
    get().pushToast(`Куплено: ${def.name}`, 'success');
    void persist(get());
  },

  sellProperty: (id) => {
    const def = PROPERTIES.find((p) => p.id === id);
    if (!def) return;
    const state = get();
    const p = state.properties[id];
    if (!p || !p.owned) return;
    set({
      money: state.money + p.currentValue,
      totalEarned: state.totalEarned + Math.max(0, p.currentValue - p.purchasePrice),
      properties: {
        ...state.properties,
        [id]: { ...p, owned: false, purchasePrice: 0 },
      },
    });
    get().pushToast(`Продано: ${def.name}`, 'success');
    void persist(get());
  },

  triggerEvent: () => {
    const state = get();
    const result = rollEvent(state.money, state.stocks);
    set({
      money: result.newMoney,
      stocks: { ...state.stocks, ...result.stockUpdates },
      eventsLog: [result.event, ...state.eventsLog].slice(0, 30),
      lastEventAt: Date.now(),
    });
    get().pushToast(`${result.event.emoji} ${result.event.title}`, 'event');
  },

  resetGame: async () => {
    await clearSave();
    set({ ...freshSnapshot(), hydrated: true, tab: 'dashboard', toasts: [] });
  },

  computeSnapshot: () => {
    const s = get();
    return {
      money: s.money,
      netWorth: computeNetWorth(s.money, s.businesses, s.stocks, s.properties),
      totalEarned: s.totalEarned,
      businesses: s.businesses,
      stocks: s.stocks,
      properties: s.properties,
      achievementsUnlocked: s.achievementsUnlocked,
      startedAt: s.startedAt,
    };
  },
}));

function randn(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function rollEvent(
  money: number,
  stocks: Record<string, StockState>,
): { event: GameEvent; newMoney: number; stockUpdates: Record<string, StockState> } {
  const totalWeight = EVENTS.reduce((s, e) => s + e.weight, 0);
  let r = Math.random() * totalWeight;
  let chosen = EVENTS[0];
  for (const e of EVENTS) {
    if (r < e.weight) {
      chosen = e;
      break;
    }
    r -= e.weight;
  }

  let newMoney = money;
  const stockUpdates: Record<string, StockState> = {};

  if (chosen.effect.cashPercent) {
    const { min, max } = chosen.effect.cashPercent;
    const pct = min + Math.random() * (max - min);
    newMoney = Math.max(0, money + money * pct);
  }
  if (chosen.effect.cashFlat) {
    const { min, max } = chosen.effect.cashFlat;
    const flat = min + Math.random() * (max - min);
    newMoney = Math.max(0, newMoney + flat);
  }
  if (chosen.effect.stockShockSector && chosen.effect.stockShockMagnitude) {
    const { min, max } = chosen.effect.stockShockMagnitude;
    const shock = min + Math.random() * (max - min);
    for (const def of STOCKS) {
      if (def.sector === chosen.effect.stockShockSector) {
        const st = stocks[def.id];
        const next = Math.max(0.5, st.price * (1 + shock));
        stockUpdates[def.id] = { ...st, price: next, history: [...st.history.slice(1), next] };
      }
    }
  }

  return {
    newMoney,
    stockUpdates,
    event: {
      id: `${chosen.id}_${Date.now()}`,
      title: chosen.title,
      description: chosen.description,
      emoji: chosen.emoji,
      effect: {},
      timestamp: Date.now(),
    },
  };
}

function computeNetWorth(
  money: number,
  businesses: Record<string, BusinessState>,
  stocks: Record<string, StockState>,
  properties: Record<string, PropertyState>,
): number {
  let nw = money;
  for (const def of BUSINESSES) {
    const b = businesses[def.id];
    if (!b) continue;
    let invested = 0;
    for (let i = 0; i < b.level; i++) invested += businessCost(def, i);
    nw += invested * 0.6;
  }
  for (const def of STOCKS) {
    const st = stocks[def.id];
    if (st) nw += st.price * st.shares;
  }
  for (const def of PROPERTIES) {
    const p = properties[def.id];
    if (p?.owned) nw += p.currentValue;
  }
  return nw;
}

async function persist(state: GameStore): Promise<void> {
  const data: SnapshotData = {
    money: state.money,
    totalEarned: state.totalEarned,
    startedAt: state.startedAt,
    lastSeenAt: Date.now(),
    lastRentAt: state.lastRentAt,
    lastEventAt: state.lastEventAt,
    businesses: state.businesses,
    stocks: state.stocks,
    properties: state.properties,
    achievementsUnlocked: state.achievementsUnlocked,
    eventsLog: state.eventsLog,
    globalIncomeMult: state.globalIncomeMult,
    prestige: state.prestige,
  };
  await writeSave(JSON.stringify(data));
}

export async function hydrateGame(): Promise<void> {
  const raw = await loadSave();
  if (!raw) {
    useGameStore.setState({ hydrated: true });
    return;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<SnapshotData>;
    const fresh = freshSnapshot();
    const merged: SnapshotData = {
      ...fresh,
      ...parsed,
      businesses: mergeMap(fresh.businesses, parsed.businesses),
      stocks: mergeMap(fresh.stocks, parsed.stocks),
      properties: mergeMap(fresh.properties, parsed.properties),
      achievementsUnlocked: parsed.achievementsUnlocked ?? [],
      eventsLog: parsed.eventsLog ?? [],
    };

    // Offline progress
    const now = Date.now();
    const last = parsed.lastSeenAt ?? now;
    const elapsedSec = Math.max(0, Math.min(60 * 60 * 12, (now - last) / 1000)); // cap 12h
    let offline = 0;
    if (elapsedSec > 5) {
      for (const def of BUSINESSES) {
        const b = merged.businesses[def.id];
        if (b?.hasManager && b.level > 0) {
          const cycles = elapsedSec / def.baseCycleSec;
          offline += def.baseIncome * b.level * cycles * (merged.globalIncomeMult || 1) * 0.5; // 50% offline efficiency
        }
      }
      const propIntervals = Math.floor(elapsedSec / 60);
      for (const def of PROPERTIES) {
        const p = merged.properties[def.id];
        if (p?.owned) {
          offline += def.baseRent * propIntervals * (merged.globalIncomeMult || 1);
        }
      }
    }
    merged.money += offline;
    merged.totalEarned += offline;
    merged.lastSeenAt = now;
    merged.lastRentAt = now;

    useGameStore.setState({ ...merged, hydrated: true });

    if (offline > 0) {
      setTimeout(() => {
        useGameStore.getState().pushToast(`Пока тебя не было: +${formatNumberSafe(offline)}$`, 'success');
      }, 600);
    }
  } catch {
    useGameStore.setState({ hydrated: true });
  }
}

function mergeMap<T>(fresh: Record<string, T>, saved: Record<string, T> | undefined): Record<string, T> {
  if (!saved) return fresh;
  const out: Record<string, T> = { ...fresh };
  for (const k of Object.keys(saved)) {
    if (k in out) out[k] = { ...out[k], ...saved[k] };
  }
  return out;
}

function formatNumberSafe(n: number): string {
  if (n < 1000) return n.toFixed(0);
  if (n < 1_000_000) return `${(n / 1000).toFixed(1)}K`;
  if (n < 1_000_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n < 1_000_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  return `${(n / 1_000_000_000_000).toFixed(1)}T`;
}

export const TICK_INTERVAL_MS = TICK_MS;
