const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Q', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

export function formatMoney(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '$0';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs < 1000) return `${sign}$${abs.toFixed(abs < 10 && abs % 1 !== 0 ? 2 : 0)}`;
  let tier = Math.floor(Math.log10(abs) / 3);
  if (tier >= SUFFIXES.length) tier = SUFFIXES.length - 1;
  const scaled = abs / Math.pow(10, tier * 3);
  const fixed = scaled >= 100 ? 0 : scaled >= 10 ? 1 : decimals;
  return `${sign}$${scaled.toFixed(fixed)}${SUFFIXES[tier]}`;
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) < 1000) return n.toFixed(0);
  return formatMoney(n, 2).replace('$', '');
}

export function formatPercent(p: number, decimals = 2): string {
  return `${p >= 0 ? '+' : ''}${(p * 100).toFixed(decimals)}%`;
}

export function formatTime(sec: number): string {
  if (sec <= 0) return '0с';
  if (sec < 60) return `${sec.toFixed(1)}с`;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  if (m < 60) return `${m}м ${s}с`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h}ч ${mm}м`;
}
