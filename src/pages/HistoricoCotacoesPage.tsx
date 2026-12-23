import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ArrowLeft, TrendingUp, TrendingDown, DollarSign,
  Bitcoin, Gem, BarChart3, AlertTriangle, Clock, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DynamicSEO from "@/components/DynamicSEO";
import { isHistorySnapshot, embeddedHistorySnapshot, historyWindow, type HistorySnapshot } from "@/lib/historySnapshot";
import heroHistorico from "@/assets/historico-cotacoes.webp";
import {
  Area, AreaChart, CartesianGrid, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

// ── Types ──────────────────────────────────────────────────────────────────
type Period      = "5d" | "7d" | "30d" | "90d" | "1y";
type CategoryKey = "b3" | "crypto" | "currency" | "metal";

// Períodos por categoria — baseados nas capacidades reais de cada API gratuita:
//   Cripto: CoinGecko free → até 365 dias (7D, 30D, 90D, 1A via bootstrap/proxy)
//   Câmbio: fawazahmed jsDelivr → sem limite (qualquer data desde 2022)
//   Metais: fawazahmed (inclui XAU/XAG) → sem limite (mesma API câmbio)
//   B3:     Somente o que o cron acumulou no BD (1 ponto/dia desde ativação)
//           Períodos mostrados dinamicamente baseados em pontos reais
const ALL_PERIODS: { key: Period; label: string }[] = [
  { key: "7d",  label: "7D"  },
  { key: "30d", label: "1M"  },
  { key: "90d", label: "3M"  },
  { key: "1y",  label: "1A"  },
];
const CATEGORY_PERIODS: Record<CategoryKey, { key: Period; label: string }[]> = {
  // B3: dinâmico — só períodos com dados reais acumulados pelo cron
  b3:       ALL_PERIODS, // filtrado dinamicamente em availablePeriods
  // Cripto: CoinGecko free suporta até 365 dias — todos os períodos disponíveis via bootstrap
  crypto:   ALL_PERIODS,
  // Câmbio: fawazahmed histórico diário sem limite — todos os períodos
  currency: ALL_PERIODS,
  // Metais: mesma API do câmbio (XAU/XAG incluídos) — todos os períodos
  metal:    ALL_PERIODS,
};

interface ChartPoint  { date: string; value: number | null; label: string }
interface SnapshotPoint { date: string; price: number }
type SnapshotSeries = Record<CategoryKey, Record<string, SnapshotPoint[]>>;
interface AssetHistory {
  id: string; name: string; symbol: string;
  category: CategoryKey; icon: string;
  currentPrice: number; change24h: number;
  data: ChartPoint[]; unit: string;
  dataSource: "db";
  lastDate: string;
  missingDates: string[];
}

// ── Formatação ─────────────────────────────────────────────────────────────
const fmtBRL = (v: number) => {
  if (v >= 1_000_000) return `R$ ${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000)     return `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (v >= 1)         return `R$ ${v.toFixed(2).replace(".", ",")}`;
  if (v >= 0.01)      return `R$ ${v.toFixed(4).replace(".", ",")}`;
  return `R$ ${v.toFixed(6).replace(".", ",")}`;
};
const fmtDate = (iso: string) =>
  new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
const pctColor = (v: number) => v >= 0 ? "text-emerald-400" : "text-red-400";
const pctArrow = (v: number) =>
  v >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />;

// ── Constantes ─────────────────────────────────────────────────────────────
const PERIOD_DAYS: Record<Period, number> = { "5d": 5, "7d": 7, "30d": 30, "90d": 90, "1y": 365 };
const CAT_STROKE: Record<CategoryKey, string> = {
  b3: "#60a5fa", crypto: "#fb923c", currency: "#34d399", metal: "#facc15",
};
const CAT_BORDER: Record<CategoryKey, string> = {
  b3: "border-blue-500/30 bg-blue-500/5",
  crypto: "border-orange-500/30 bg-orange-500/5",
  currency: "border-emerald-500/30 bg-emerald-500/5",
  metal: "border-yellow-500/30 bg-yellow-500/5",
};
// ── Fallback estático ──────────────────────────────────────────────────────
const FALLBACK_ASSETS: Omit<AssetHistory, "data" | "dataSource" | "currentPrice" | "change24h" | "lastDate" | "missingDates">[] = [
  { id:"b3-PETR4", name:"Petrobras PN",       symbol:"PETR4", category:"b3",       icon:"🛢️", unit:"R$/ação" },
  { id:"b3-VALE3", name:"Vale ON",             symbol:"VALE3", category:"b3",       icon:"⛏️", unit:"R$/ação" },
  { id:"b3-ITUB4", name:"Itaú Unibanco PN",   symbol:"ITUB4", category:"b3",       icon:"🏦", unit:"R$/ação" },
  { id:"b3-BBDC4", name:"Bradesco PN",         symbol:"BBDC4", category:"b3",       icon:"🏦", unit:"R$/ação" },
  { id:"b3-ABEV3", name:"Ambev ON",            symbol:"ABEV3", category:"b3",       icon:"🍺", unit:"R$/ação" },
  { id:"b3-WEGE3", name:"WEG ON",              symbol:"WEGE3", category:"b3",       icon:"⚙️", unit:"R$/ação" },
  { id:"b3-BBAS3", name:"Banco do Brasil ON",  symbol:"BBAS3", category:"b3",       icon:"🏦", unit:"R$/ação" },
  { id:"b3-RENT3", name:"Localiza ON",         symbol:"RENT3", category:"b3",       icon:"🚗", unit:"R$/ação" },
  { id:"b3-MGLU3", name:"Magazine Luiza ON",   symbol:"MGLU3", category:"b3",       icon:"🛒", unit:"R$/ação" },
  { id:"b3-SUZB3", name:"Suzano ON",           symbol:"SUZB3", category:"b3",       icon:"🌲", unit:"R$/ação" },
  { id:"crypto-bitcoin",     name:"Bitcoin",   symbol:"BTC",   category:"crypto",   icon:"₿",  unit:"R$/un." },
  { id:"crypto-ethereum",    name:"Ethereum",  symbol:"ETH",   category:"crypto",   icon:"⟠",  unit:"R$/un." },
  { id:"crypto-solana",      name:"Solana",    symbol:"SOL",   category:"crypto",   icon:"◎",  unit:"R$/un." },
  { id:"crypto-binancecoin", name:"BNB",       symbol:"BNB",   category:"crypto",   icon:"🟡", unit:"R$/un." },
  { id:"crypto-cardano",     name:"Cardano",   symbol:"ADA",   category:"crypto",   icon:"🔵", unit:"R$/un." },
  { id:"crypto-ripple",      name:"XRP",       symbol:"XRP",   category:"crypto",   icon:"💧", unit:"R$/un." },
  { id:"crypto-chainlink",   name:"Chainlink", symbol:"LINK",  category:"crypto",   icon:"🔗", unit:"R$/un." },
  { id:"crypto-polkadot",    name:"Polkadot",  symbol:"DOT",   category:"crypto",   icon:"⬤",  unit:"R$/un." },
  { id:"cur-USD", name:"Dólar Americano",   symbol:"USD", category:"currency", icon:"🇺🇸", unit:"R$/USD" },
  { id:"cur-EUR", name:"Euro",              symbol:"EUR", category:"currency", icon:"🇪🇺", unit:"R$/EUR" },
  { id:"cur-ARS", name:"Peso Argentino",    symbol:"ARS", category:"currency", icon:"🇦🇷", unit:"R$/ARS" },
  { id:"cur-PYG", name:"Guarani Paraguaio", symbol:"PYG", category:"currency", icon:"🇵🇾", unit:"R$/PYG" },
  { id:"metal-XAU", name:"Ouro (grama)",  symbol:"XAU", category:"metal", icon:"🥇", unit:"R$/g" },
  { id:"metal-XAG", name:"Prata (grama)", symbol:"XAG", category:"metal", icon:"🥈", unit:"R$/g" },
];

// ── Custom Tooltip ─────────────────────────────────────────────────────────
const CustomTooltip = ({
  active, payload,
}: { active?: boolean; payload?: { value: number; payload: ChartPoint }[] }) => {
  if (!active || !payload?.length || payload[0].value == null) return null;
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-lg text-sm">
      <p className="text-muted-foreground text-xs mb-0.5">{payload[0].payload.label}</p>
      <p className="font-bold text-foreground">{fmtBRL(payload[0].value)}</p>
    </div>
  );
};

const SNAPSHOT_CACHE_KEY = "vc_history_snapshot_v1";

function readCachedSnapshot(): HistorySnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_CACHE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return isHistorySnapshot(parsed) ? parsed : null;
  } catch { return null; }
}

function initialHistory() {
  const cached = readCachedSnapshot();
  const embedded = embeddedHistorySnapshot();
  return !cached ? embedded : !embedded ? cached : Date.parse(cached.generatedAt) >= Date.parse(embedded.generatedAt) ? cached : embedded;
}

// ── Página principal ───────────────────────────────────────────────────────
const HistoricoCotacoesPage = () => {
  const [period, setPeriod]               = useState<Period>("30d");
  const [category, setCategory]           = useState<CategoryKey>("b3");
  const [assets, setAssets]               = useState<AssetHistory[]>([]);
  const [selected, setSelected]           = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["history_snapshot"],
    initialData: initialHistory() ?? undefined,
    initialDataUpdatedAt: 0,
    staleTime: 300_000,
    retry: false,
    queryFn: async () => {
      const response = await fetch("/api.php?action=history_snapshot", { signal: AbortSignal.timeout(15_000), cache: "no-cache" });
      if (!response.ok) throw new Error("Histórico indisponível");
      const value: unknown = await response.json();
      if (!isHistorySnapshot(value)) throw new Error("Histórico inválido");
      try { localStorage.setItem(SNAPSHOT_CACHE_KEY, JSON.stringify(value)); } catch { /* cache opcional */ }
      return value;
    },
  });
  const snapshot = query.data;
  const loading = query.isPending;
  const stale = query.isError;
  const isFallback = !snapshot;
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    if (!snapshot) return;
    const updated = new Date(snapshot.generatedAt);
    setLastUpdated(updated.toLocaleDateString("pt-BR") + " " + updated.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
  }, [snapshot]);

  const preparedAssets = useMemo<AssetHistory[]>(() => {
    if (!snapshot) return [];
    const days = PERIOD_DAYS[period];
    return FALLBACK_ASSETS.flatMap(meta => {
      const points = snapshot.assets[meta.category]?.[meta.symbol] ?? [];
      if (!points.length) return [];
      const currentPrice = points[points.length - 1].price;
      const previousPrice = points[points.length - 2]?.price ?? currentPrice;
      const lastDate = points[points.length - 1].date;
      const confirmedB3Dates = Object.values(snapshot.assets.b3).flatMap(series => series.map(p => p.date)).filter(date => new Date(date + "T12:00:00Z").getUTCDay() !== 0 && new Date(date + "T12:00:00Z").getUTCDay() !== 6);
      const known = new Set(points.map(p => p.date));
      const missingDates = snapshot.state?.[meta.category]?.[meta.symbol]?.missing_dates
        ?? (meta.category === "b3" ? [...new Set(confirmedB3Dates)].filter(date => !known.has(date))
          : historyWindow(points, 365, meta.category).filter(point => point.value === null).map(point => point.date));
      // Se todos os dias recentes falharem, mantém a última janela real, com data explícita.
      const anchor = Date.parse(lastDate + "T12:00:00Z") < Date.now() - days * 86400000 ? new Date(lastDate + "T12:00:00Z") : new Date();
      return [{
        ...meta,
        currentPrice,
        change24h: previousPrice > 0 ? ((currentPrice - previousPrice) / previousPrice) * 100 : 0,
        dataSource: "db" as const,
        lastDate, missingDates,
        data: historyWindow(points, days, meta.category, missingDates, anchor),
      }];
    });
  }, [snapshot, period]);

  useEffect(() => {
    setAssets(preparedAssets);
    setSelected(previous => {
      if (preparedAssets.some(asset => asset.id === previous && asset.category === category)) return previous;
      return preparedAssets.find(asset => asset.category === category)?.id ?? preparedAssets[0]?.id ?? null;
    });
  }, [preparedAssets, category]);


  const filtered      = assets.filter(a => a.category === category);
  const selectedAsset = assets.find(a => a.id === selected);
  // Se DB tiver 1A de cripto, desbloqueia o período
  // Períodos disponíveis por categoria:
  // - Cripto/Câmbio/Metais: todos os períodos (APIs suportam bootstrap de 1 ano)
  //   Mas mostra aviso "sem dados" no gráfico se o BD ainda não foi populado
  // - B3: dinâmico baseado em pontos reais (Yahoo Finance não confiável, só cron)
  // Todos os períodos (7D, 1M, 3M, 1A) ficam sempre visíveis em todas as categorias.
  // Quando o BD da B3 ainda não tem pontos suficientes para 3M ou 1A, o gráfico
  // exibe o aviso de "sem dados" via dataSourceLabel.
  const availablePeriods = ALL_PERIODS;

  const handleCategoryChange = (cat: CategoryKey) => {
    setCategory(cat);
    const periodsForCat = CATEGORY_PERIODS[cat];
    if (!periodsForCat.some(p => p.key === period)) {
      setPeriod(periodsForCat[1]?.key ?? periodsForCat[0].key);
    }
  };

  const validChart = selectedAsset?.data.filter(point => point.value !== null) ?? [];
  const chartChange = validChart.length > 1
    ? ((validChart[validChart.length - 1].value! - validChart[0].value!) / validChart[0].value!) * 100 : 0;
  const missingAssets = FALLBACK_ASSETS.filter(meta => meta.category === category && !assets.some(asset => asset.id === meta.id));
  const gapDays = selectedAsset?.missingDates ?? [];
  const oldPrice = selectedAsset && Date.parse(selectedAsset.lastDate + "T12:00:00Z") < Date.now() - (category === "b3" ? 4 : 2) * 86400000;

  const dataSourceLabel = () => "✓ Histórico real salvo no VicioCode";
  const dataSourceStyle = () => "bg-emerald-500/15 text-emerald-400";

  // Ordem igual à /cotacoes: B3 → Câmbio → Metais → Cripto
  const categories: { key: CategoryKey; label: string; icon: React.ReactNode }[] = [
    { key: "b3",       label: "B3",     icon: <TrendingUp className="h-4 w-4" /> },
    { key: "currency", label: "Câmbio", icon: <DollarSign className="h-4 w-4" /> },
    { key: "metal",    label: "Metais", icon: <Gem        className="h-4 w-4" /> },
    { key: "crypto",   label: "Cripto", icon: <Bitcoin    className="h-4 w-4" /> },
  ];

  return (
    <>
      <DynamicSEO />
      
      {/* Hero Banner — full-width, outside container */}
      <div className="relative w-full overflow-hidden" style={{height:"min(56vw, 360px)", minHeight:"200px"}}>
        <img
          fetchpriority="high"
          src={heroHistorico}
          alt="Histórico de Cotações — Bitcoin, Ouro, B3"
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10 flex flex-col justify-between px-6 md:px-16 py-5 md:py-8">
          {/* Top nav */}
          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/financas">
              <Button variant="ghost" size="sm" className="gap-1.5 text-white/80 hover:text-white hover:bg-white/10 font-medium h-8 px-3">
                <ArrowLeft className="h-3.5 w-3.5" />Finanças
              </Button>
            </Link>
            <Link to="/cotacoes">
              <Button
                variant="default"
                size="lg"
                className="gap-2 bg-invest hover:bg-invest/90 text-white font-bold shadow-xl shadow-invest/40 text-sm md:text-base px-5 md:px-6"
              >
                <BarChart3 className="h-4 w-4 md:h-5 md:w-5" />
                Ver Cotações
              </Button>
            </Link>
            <div className="ml-auto flex items-center gap-2">
              {lastUpdated && (
                <span className="hidden sm:flex items-center gap-1.5 text-xs text-white/60">
                  <Clock className="h-3 w-3" />{lastUpdated}
                </span>
              )}
            </div>
          </div>
          {/* Título na parte inferior */}
          <div>
            <span className="text-invest font-bold text-xs uppercase tracking-widest mb-1 block">Finanças • Análise Histórica</span>
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight">
              <span className="text-invest">Histórico</span> de Cotações
            </h1>
            <p className="text-white/70 text-sm mt-1 hidden sm:block">
              Evolução de preços — B3, Câmbio, Metais e Criptomoedas
            </p>
          </div>
        </div>
      </div>

      <div className="container py-8 max-w-7xl">

        {/* Avisos */}
        {isFallback && !loading && (
          <div className="flex items-start gap-3 mb-4 p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-sm text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Histórico indisponível no momento. Ainda não há uma cópia válida disponível; nenhum preço de exemplo será exibido.</span>
          </div>
        )}
        {snapshot && !loading && (
          <div className="flex items-start gap-3 mb-4 p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-sm text-emerald-300">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{stale ? "Não foi possível atualizar agora. Exibindo a última cópia válida salva, com a data indicada acima." : "Histórico real preparado automaticamente; confira também a data do último preço de cada ativo."}</span>
          </div>
        )}

        {snapshot && (snapshot.partial || stale) && <p className="mb-4 text-sm text-amber-300" role="status">Cobertura parcial ou atualização pendente. Os preços existentes permanecem visíveis; dias sem dados não são estimados.</p>}
        {missingAssets.length > 0 && !loading && <p className="mb-4 text-sm text-muted-foreground">Sem histórico nesta cópia: {missingAssets.map(a => a.symbol).join(", ")}. A recuperação é automática.</p>}

        {/* Filtros categoria + período */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {categories.map(c => (
            <button
              key={c.key}
              onClick={() => handleCategoryChange(c.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                category === c.key
                  ? "bg-invest text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {c.icon}{c.label}
              <span className={`text-xs font-normal ${category === c.key ? "text-white/70" : "text-muted-foreground/60"}`}>
                ({assets.filter(a => a.category === c.key).length})
              </span>
            </button>
          ))}
          <div className="ml-auto flex gap-1">
            {availablePeriods.map(p => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  period === p.key
                    ? "bg-invest text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Layout principal */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-muted rounded-2xl h-96" />
            <div className="space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-muted rounded-xl h-16" />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {/* Gráfico principal */}
            <div className="lg:col-span-2">
              {selectedAsset ? (
                <div className="bg-card border border-border rounded-2xl p-5">
                  <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{selectedAsset.icon}</span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display text-xl font-bold">{selectedAsset.symbol}</span>
                          <span className={`flex items-center gap-0.5 text-sm font-bold ${pctColor(selectedAsset.change24h)}`}>
                            {pctArrow(selectedAsset.change24h)}
                            {selectedAsset.change24h > 0 ? "+" : ""}{selectedAsset.change24h.toFixed(2)}% entre os últimos registros
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">{selectedAsset.name}</div>
                        <span className={`inline-flex items-center gap-1 mt-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${dataSourceStyle()}`}>
                          {dataSourceLabel()}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{fmtBRL(selectedAsset.currentPrice)}</div>
                      <div className="text-xs text-muted-foreground mb-1">{selectedAsset.unit}</div>
                      <div className={`text-sm font-bold ${pctColor(chartChange)}`}>
                        {chartChange > 0 ? "+" : ""}{chartChange.toFixed(2)}% no período
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground mb-3">Último preço: {new Date(selectedAsset.lastDate + "T12:00:00").toLocaleDateString("pt-BR")}. Variação entre registros disponíveis, não em tempo real.</p>
                  {(gapDays.length > 0 || oldPrice) && <div role="status" className="text-sm text-amber-300 mb-3 p-3 rounded-lg border border-amber-500/30 bg-amber-500/10">
                    {gapDays.length > 0 ? `Faltam ${gapDays.length} dias no último ano: ${gapDays.slice(0, 5).map(fmtDate).join(", ")}${gapDays.length > 5 ? "…" : ""}. ` : "Há dias recentes ainda não confirmados pela fonte. "}
                    Estamos recuperando. As lacunas ficam em branco, sem preços estimados.
                  </div>}
                  {validChart.length < 2 ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-3 text-center px-4">
                      <Info className="h-10 w-10 text-muted-foreground/40" />
                      <div>
                        <p className="text-muted-foreground font-medium text-sm">
                          Histórico indisponível nesta cópia
                        </p>
                        <p className="text-xs text-muted-foreground/70 mt-1 max-w-sm">
                          Não há dois preços confirmados neste período. Os dados existentes permanecem salvos; experimente 1A.
                        </p>
                      </div>
                    </div>
                  ) : (

                  <ResponsiveContainer key={`main-${selectedAsset.id}-${period}`} width="100%" height={280}>
                    <AreaChart data={selectedAsset.data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`areaGrad-${selectedAsset.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor={CAT_STROKE[selectedAsset.category]} stopOpacity={0.25} />
                          <stop offset="95%" stopColor={CAT_STROKE[selectedAsset.category]} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis
                        dataKey="label" tick={{ fontSize: 11, fill: "#6b7280" }}
                        tickLine={false} axisLine={false}
                        interval={Math.max(1, Math.floor(selectedAsset.data.length / 7))}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#6b7280" }}
                        tickLine={false} axisLine={false} width={72}
                        tickFormatter={v => {
                          if (v >= 100000) return `${(v / 1000).toFixed(0)}k`;
                          if (v >= 1000)   return `${(v / 1000).toFixed(1)}k`;
                          if (v < 0.01)    return v.toFixed(5);
                          if (v < 1)       return v.toFixed(3);
                          return v.toFixed(2);
                        }}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="linear" connectNulls={false} dataKey="value"
                        stroke={CAT_STROKE[selectedAsset.category]} strokeWidth={2}
                        fill={`url(#areaGrad-${selectedAsset.id})`} dot={{ r: 2 }}
                        activeDot={{ r: 4, fill: CAT_STROKE[selectedAsset.category], strokeWidth: 0 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                  )}

                  {validChart.length > 1 && (() => {
                    const vals    = validChart.map(d => d.value!);
                    const minVal  = Math.min(...vals);
                    const maxVal  = Math.max(...vals);
                    const minDate = validChart[vals.indexOf(minVal)]?.label;
                    const maxDate = validChart[vals.indexOf(maxVal)]?.label;
                    return (
                      <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-border">
                        <div className="text-center">
                          <div className="text-[10px] text-muted-foreground mb-0.5">Mínima</div>
                          <div className="text-sm font-bold text-red-400">{fmtBRL(minVal)}</div>
                          <div className="text-[10px] text-muted-foreground">{minDate}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] text-muted-foreground mb-0.5">Último preço</div>
                          <div className="text-sm font-bold">{fmtBRL(selectedAsset.currentPrice)}</div>
                          <div className="text-[10px] text-muted-foreground">{fmtDate(selectedAsset.lastDate)}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] text-muted-foreground mb-0.5">Máxima</div>
                          <div className="text-sm font-bold text-emerald-400">{fmtBRL(maxVal)}</div>
                          <div className="text-[10px] text-muted-foreground">{maxDate}</div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="bg-card border border-border rounded-2xl p-5 flex items-center justify-center h-80 text-muted-foreground">
                  Não há preços confirmados nesta categoria. A recuperação é automática; as demais categorias permanecem disponíveis.
                </div>
              )}
            </div>

            {/* Lista de ativos */}
            <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">Nenhum ativo nesta categoria</div>
              ) : filtered.map(asset => (
                <button
                  key={asset.id}
                  onClick={() => setSelected(asset.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all hover:scale-[1.01] ${
                    selected === asset.id
                      ? `${CAT_BORDER[asset.category]} ring-1 ring-invest/40`
                      : "border-border bg-card hover:border-invest/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{asset.icon}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm">{asset.symbol}</span>
                          <span className="text-[9px] font-bold text-emerald-400">REAL</span>
                        </div>
                        <div className="text-xs text-muted-foreground truncate max-w-[110px]">{asset.name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-sm">{fmtBRL(asset.currentPrice)}</div>
                      <div className={`flex items-center justify-end gap-0.5 text-xs font-bold ${pctColor(asset.change24h)}`}>
                        {pctArrow(asset.change24h)}
                        {asset.change24h > 0 ? "+" : ""}{asset.change24h.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  {selected === asset.id && asset.data.length > 2 && (
                    <div className="mt-2 h-8 opacity-70">
                      <ResponsiveContainer key={`spark-${asset.id}`} width="100%" height={32}>
                        <LineChart data={asset.data.slice(-Math.min(30, asset.data.length))}>
                          <Line type="linear" connectNulls={false} dataKey="value" stroke={CAT_STROKE[asset.category]} strokeWidth={1.5} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Rodapé */}
        <div className="mt-6 bg-card border border-border rounded-2xl p-5">
          <h2 className="font-display text-base font-bold mb-3">Sobre os Dados</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <div>
              <strong className="text-foreground">📊 B3 — 10 ações</strong>
              <p className="text-xs text-muted-foreground mt-0.5">PETR4, VALE3, ITUB4, BBDC4, ABEV3, WEGE3, BBAS3, RENT3, MGLU3, SUZB3. Série real salva previamente.</p>
            </div>
            <div>
              <strong className="text-foreground">₿ Cripto — 8 moedas</strong>
              <p className="text-xs text-muted-foreground mt-0.5">BTC, ETH, SOL, BNB, ADA, XRP, LINK, DOT. Série real atualizada pelo servidor.</p>
            </div>
            <div>
              <strong className="text-foreground">💱 Câmbio — 4 moedas</strong>
              <p className="text-xs text-muted-foreground mt-0.5">USD, EUR, ARS, PYG. Série real atualizada pelo servidor.</p>
            </div>
            <div>
              <strong className="text-foreground">🥇 Metais — 2 ativos</strong>
              <p className="text-xs text-muted-foreground mt-0.5">Ouro e prata por grama em BRL. Série real atualizada pelo servidor.</p>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground mt-3 pt-3 border-t border-border">
            💾 O histórico é acumulado automaticamente no banco de dados a cada atualização. Dados para fins informativos — não constituem recomendação de investimento.
          </p>
        </div>
      </div>
    </>
  );
};

export default HistoricoCotacoesPage;
