export type Tab = 'dashboard' | 'businesses' | 'stocks' | 'realestate' | 'events' | 'achievements';

export interface BusinessDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  baseCost: number;
  baseIncome: number;
  baseCycleSec: number;
  costGrowth: number;
  managerCost: number;
  category: 'food' | 'tech' | 'service' | 'industry' | 'entertainment' | 'finance';
}

export interface BusinessState {
  id: string;
  level: number;
  hasManager: boolean;
  cycleStart: number; // ms timestamp; 0 means idle
}

export interface StockDef {
  id: string;
  ticker: string;
  name: string;
  emoji: string;
  basePrice: number;
  volatility: number; // 0..1
  drift: number; // average expected return per tick
  sector: string;
}

export interface StockState {
  id: string;
  price: number;
  history: number[]; // last N prices
  shares: number;
  avgBuyPrice: number;
}

export interface PropertyDef {
  id: string;
  name: string;
  emoji: string;
  city: string;
  basePrice: number;
  baseRent: number; // per minute when owned
  appreciation: number; // small drift per tick
  description: string;
}

export interface PropertyState {
  id: string;
  owned: boolean;
  currentValue: number;
  purchasePrice: number;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  emoji: string;
  effect: {
    moneyDelta?: number;
    moneyMultiplier?: number;
    stockShockSector?: string;
    stockShockMagnitude?: number; // -1..1
  };
  timestamp: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  condition: (s: GameSnapshot) => boolean;
  reward: number;
}

export interface GameSnapshot {
  money: number;
  netWorth: number;
  totalEarned: number;
  businesses: Record<string, BusinessState>;
  stocks: Record<string, StockState>;
  properties: Record<string, PropertyState>;
  achievementsUnlocked: string[];
  startedAt: number;
}
