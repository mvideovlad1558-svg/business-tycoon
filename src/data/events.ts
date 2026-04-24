export interface EventTemplate {
  id: string;
  title: string;
  emoji: string;
  description: string;
  weight: number;
  effect: {
    cashPercent?: { min: number; max: number }; // delta as percent of cash
    cashFlat?: { min: number; max: number };
    stockShockSector?: string;
    stockShockMagnitude?: { min: number; max: number };
  };
}

export const EVENTS: EventTemplate[] = [
  {
    id: 'tax_audit',
    title: 'Налоговая проверка',
    emoji: '📋',
    description: 'Инспектор пришёл с проверкой. Часть денег ушла на штрафы.',
    weight: 4,
    effect: { cashPercent: { min: -0.04, max: -0.015 } },
  },
  {
    id: 'media_buzz',
    title: 'Хайп в медиа',
    emoji: '🎉',
    description: 'О твоей империи написали все блогеры — приток клиентов.',
    weight: 3,
    effect: { cashPercent: { min: 0.03, max: 0.08 } },
  },
  {
    id: 'lottery',
    title: 'Случайная находка',
    emoji: '💰',
    description: 'Бухгалтер нашёл забытый счёт.',
    weight: 2,
    effect: { cashFlat: { min: 1000, max: 50000 } },
  },
  {
    id: 'tech_boom',
    title: 'Tech-бум',
    emoji: '🚀',
    description: 'Технологический сектор взлетает.',
    weight: 2,
    effect: { stockShockSector: 'tech', stockShockMagnitude: { min: 0.04, max: 0.12 } },
  },
  {
    id: 'tech_crash',
    title: 'Tech-обвал',
    emoji: '📉',
    description: 'Bubble лопнул, технологический сектор просел.',
    weight: 2,
    effect: { stockShockSector: 'tech', stockShockMagnitude: { min: -0.12, max: -0.04 } },
  },
  {
    id: 'crypto_pump',
    title: 'Крипта пампится',
    emoji: '🪙',
    description: 'Илон опять что-то твитнул.',
    weight: 2,
    effect: { stockShockSector: 'crypto', stockShockMagnitude: { min: 0.08, max: 0.25 } },
  },
  {
    id: 'crypto_dump',
    title: 'Крипта в дампе',
    emoji: '💥',
    description: 'Биржа упала, всем плохо.',
    weight: 2,
    effect: { stockShockSector: 'crypto', stockShockMagnitude: { min: -0.25, max: -0.08 } },
  },
  {
    id: 'oil_shock',
    title: 'Нефтяной шок',
    emoji: '🛢️',
    description: 'OPEC сократил добычу — цены полетели.',
    weight: 2,
    effect: { stockShockSector: 'energy', stockShockMagnitude: { min: 0.05, max: 0.15 } },
  },
  {
    id: 'gold_rally',
    title: 'Золотой рывок',
    emoji: '🪙',
    description: 'Инвесторы бегут в защитные активы.',
    weight: 2,
    effect: { stockShockSector: 'commodity', stockShockMagnitude: { min: 0.03, max: 0.1 } },
  },
  {
    id: 'employee_bonus',
    title: 'Премии сотрудникам',
    emoji: '🎁',
    description: 'Команда работает — команде премию.',
    weight: 3,
    effect: { cashPercent: { min: -0.02, max: -0.005 } },
  },
  {
    id: 'big_contract',
    title: 'Крупный контракт',
    emoji: '🤝',
    description: 'Подписан жирный B2B-контракт.',
    weight: 2,
    effect: { cashPercent: { min: 0.05, max: 0.12 } },
  },
  {
    id: 'cyberattack',
    title: 'Кибератака',
    emoji: '🛡️',
    description: 'Хакеры положили серверы. IT-сектор страдает.',
    weight: 1,
    effect: { stockShockSector: 'tech', stockShockMagnitude: { min: -0.08, max: -0.03 } },
  },
];
