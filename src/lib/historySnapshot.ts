import { validSnapshot } from "../../scripts/lib-history-data.mjs";
export const HISTORY_ASSETS = {
  b3: ["PETR4", "VALE3", "ITUB4", "BBDC4", "ABEV3", "WEGE3", "BBAS3", "RENT3", "MGLU3", "SUZB3"],
  crypto: ["BTC", "ETH", "SOL", "BNB", "ADA", "XRP", "LINK", "DOT"],
  currency: ["USD", "EUR", "ARS", "PYG"],
  metal: ["XAU", "XAG"],
} as const;

export interface HistorySnapshot {
  generatedAt: string;
  state?: Partial<Record<keyof typeof HISTORY_ASSETS, Record<string, {missing_dates?: string[]; last_date?: string; complete?: boolean}>>>;
  partial?: boolean;
  assets: Record<keyof typeof HISTORY_ASSETS, Record<string, { date: string; price: number }[]>>;
}

export function isHistorySnapshot(value: unknown): value is HistorySnapshot {
  return validSnapshot(value);
}

declare const __HISTORY_BOOTSTRAP__: unknown;
export function embeddedHistorySnapshot(): HistorySnapshot | null {
  const value = typeof __HISTORY_BOOTSTRAP__ === "undefined" ? null : __HISTORY_BOOTSTRAP__;
  return isHistorySnapshot(value) ? value : null;
}

// Janela de dias corridos, não os últimos N registros: buracos não viram preços.
export function historyWindow(points: { date: string; price: number }[], days: number,
  type: keyof typeof HISTORY_ASSETS, missing: string[] = [], today = new Date()) {
  const end = today.toISOString().slice(0, 10);
  const startDate = new Date(end + "T12:00:00Z");
  startDate.setUTCDate(startDate.getUTCDate() - days);
  const start = startDate.toISOString().slice(0, 10);
  const prices = new Map(points.filter(p => p.date >= start && p.date <= end).map(p => [p.date, p.price]));
  const dates = new Set(prices.keys());
  if (type === "b3") {
    missing.filter(d => d >= start && d < end).forEach(d => dates.add(d));
  } else {
    for (let d = new Date(start + "T12:00:00Z"); d.toISOString().slice(0, 10) < end; d.setUTCDate(d.getUTCDate() + 1)) {
      dates.add(d.toISOString().slice(0, 10));
    }
  }
  return [...dates].sort().map(date => ({ date, value: prices.get(date) ?? null,
    label: new Date(date + "T12:00:00Z").toLocaleDateString("pt-BR", {day: "2-digit", month: "2-digit", timeZone: "UTC"}) }));
}
