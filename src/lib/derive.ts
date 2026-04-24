import { BUSINESSES, businessCost } from '../data/businesses';
import { STOCKS } from '../data/stocks';
import { PROPERTIES } from '../data/properties';
import type { BusinessState, PropertyState, StockState } from '../types';

export function computeNetWorthFromState(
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

export function totalIncomePerSec(
  businesses: Record<string, BusinessState>,
  globalMult: number,
): number {
  let ips = 0;
  for (const def of BUSINESSES) {
    const b = businesses[def.id];
    if (!b || b.level <= 0 || !b.hasManager) continue;
    ips += (def.baseIncome * b.level * globalMult) / def.baseCycleSec;
  }
  return ips;
}

export function totalRentPerSec(
  properties: Record<string, PropertyState>,
  globalMult: number,
): number {
  let rps = 0;
  for (const def of PROPERTIES) {
    const p = properties[def.id];
    if (!p?.owned) continue;
    rps += (def.baseRent * globalMult) / 60;
  }
  return rps;
}

export function portfolioValue(stocks: Record<string, StockState>): number {
  let v = 0;
  for (const id of Object.keys(stocks)) v += stocks[id].price * stocks[id].shares;
  return v;
}

export function realEstateValue(properties: Record<string, PropertyState>): number {
  let v = 0;
  for (const id of Object.keys(properties)) {
    if (properties[id].owned) v += properties[id].currentValue;
  }
  return v;
}
