export const HISTORY_CODES = {
  b3: ['PETR4','VALE3','ITUB4','BBDC4','ABEV3','WEGE3','BBAS3','RENT3','MGLU3','SUZB3'],
  crypto: ['BTC','ETH','SOL','BNB','ADA','XRP','LINK','DOT'],
  currency: ['USD','EUR','ARS','PYG'], metal: ['XAU','XAG'],
};
export function validSnapshot(value) {
  if (!value || typeof value.generatedAt !== 'string' || !Number.isFinite(Date.parse(value.generatedAt)) || !value.assets) return false;
  let count = 0;
  return Object.entries(HISTORY_CODES).every(([type, codes]) => codes.every(code => {
    const points = value.assets[type]?.[code];
    // Cada ativo deve estar identificado, ainda que sem preço. Não aceitar um JSON de erro.
    if (!Array.isArray(points)) return false;
    count += points.length;
    return points.every((p, i) => p && typeof p.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date)
      && Number.isFinite(Date.parse(p.date + 'T12:00:00Z'))
      && new Date(p.date + 'T12:00:00Z').toISOString().slice(0, 10) === p.date
      && typeof p.price === 'number' && Number.isFinite(p.price) && p.price > 0
      && (i === 0 || p.date > points[i - 1].date));
  })) && count > 0;
}
