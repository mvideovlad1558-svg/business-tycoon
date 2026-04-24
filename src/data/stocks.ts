import type { StockDef } from '../types';

export const STOCKS: StockDef[] = [
  { id: 'aapl', ticker: 'APLE', name: 'Apple-like', emoji: '🍎', basePrice: 175, volatility: 0.018, drift: 0.0005, sector: 'tech' },
  { id: 'msft', ticker: 'MICR', name: 'Microsoft-like', emoji: '🪟', basePrice: 410, volatility: 0.016, drift: 0.0006, sector: 'tech' },
  { id: 'nvda', ticker: 'NVID', name: 'NVidia-like', emoji: '🎮', basePrice: 950, volatility: 0.035, drift: 0.0009, sector: 'tech' },
  { id: 'tsla', ticker: 'TESL', name: 'Tesla-like', emoji: '⚡', basePrice: 245, volatility: 0.04, drift: 0.0003, sector: 'auto' },
  { id: 'jpmc', ticker: 'JPMC', name: 'JP-Bank', emoji: '🏦', basePrice: 195, volatility: 0.012, drift: 0.0003, sector: 'finance' },
  { id: 'gold', ticker: 'GOLD', name: 'Gold ETF', emoji: '🪙', basePrice: 2350, volatility: 0.008, drift: 0.0002, sector: 'commodity' },
  { id: 'oil', ticker: 'OILX', name: 'Oil Futures', emoji: '🛢️', basePrice: 78, volatility: 0.025, drift: 0.0001, sector: 'energy' },
  { id: 'btc', ticker: 'BITC', name: 'Crypto Index', emoji: '₿', basePrice: 65000, volatility: 0.06, drift: 0.0008, sector: 'crypto' },
  { id: 'eth', ticker: 'ETHR', name: 'Ether Index', emoji: '◆', basePrice: 3200, volatility: 0.055, drift: 0.0007, sector: 'crypto' },
  { id: 'pharma', ticker: 'PHRM', name: 'PharmaCorp', emoji: '💊', basePrice: 132, volatility: 0.02, drift: 0.0004, sector: 'health' },
  { id: 'lux', ticker: 'LUXR', name: 'Luxury Holdings', emoji: '👜', basePrice: 880, volatility: 0.022, drift: 0.0005, sector: 'retail' },
  { id: 'space', ticker: 'SPCX', name: 'SpaceCorp', emoji: '🚀', basePrice: 420, volatility: 0.05, drift: 0.001, sector: 'aerospace' },
];
