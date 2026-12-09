"use client";

import { useCallback, useEffect, useState } from "react";

type Asset = {
  symbol: string;
  name: string;
  price: number | null;
  change24h: number | null;
  change7d: number | null;
  image?: string;
  icon?: string;
};

type Analysis = {
  topBuy: { symbol: string; name: string; confidence: number; reason: string };
  topAvoidOrSell: { symbol: string; name: string; reason: string };
  allocation: { symbol: string; percentage: number; action: "BUY" | "HOLD" | "TRIM" }[];
  summary: string;
  disclaimer: string;
};

const COINGECKO_IDS: { id: string; symbol: string; name: string }[] = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "solana", symbol: "SOL", name: "Solana" },
  { id: "pax-gold", symbol: "GOLD", name: "Gold (PAXG proxy)" },
  { id: "kinesis-silver", symbol: "SILVER", name: "Silver (KAG proxy)" },
];

const STOCKS = [
  { ticker: "^GSPC", symbol: "SPX", domain: "spglobal.com", name: "S&P 500", icon: "📈" },
  { ticker: "TSLA", symbol: "TSLA", domain: "tesla.com", name: "Tesla", icon: "🚗" },
  { ticker: "SPCX", symbol: "SPCX", domain: "spacex.com", name: "SpaceX", icon: "🚀" },
  { ticker: "AAPL", symbol: "AAPL", domain: "apple.com", name: "Apple", icon: "🍎" },
  { ticker: "NVDA", symbol: "NVDA", domain: "nvidia.com", name: "NVIDIA", icon: "🎮" },
  { ticker: "KO", symbol: "KO", domain: "coca-colacompany.com", name: "Coca-Cola", icon: "🥤" },
  { ticker: "XOM", symbol: "XOM", domain: "exxonmobil.com", name: "ExxonMobil (Oil)", icon: "🛢️" },
];

async function fetchCrypto(): Promise<Asset[]> {
  const ids = COINGECKO_IDS.map((c) => c.id).join(",");
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h,7d`,
    );
    if (!res.ok) throw new Error(String(res.status));
    const rows: {
      id: string;
      current_price: number;
      image?: string;
      price_change_percentage_24h_in_currency?: number;
      price_change_percentage_7d_in_currency?: number;
    }[] = await res.json();
    return COINGECKO_IDS.map((c) => {
      const r = rows.find((x) => x.id === c.id);
      return {
        symbol: c.symbol,
        name: c.name,
        image: r?.image,
        price: r?.current_price ?? null,
        change24h: r?.price_change_percentage_24h_in_currency ?? null,
        change7d: r?.price_change_percentage_7d_in_currency ?? null,
      };
    });
  } catch {
    return COINGECKO_IDS.map((c) => ({
      symbol: c.symbol,
      name: c.name,
      price: null,
      change24h: null,
      change7d: null,
    }));
  }
}

async function fetchStock(st: (typeof STOCKS)[number]): Promise<Asset> {
  const empty: Asset = { symbol: st.symbol, name: st.name, icon: st.icon, image: st.domain ? `https://www.google.com/s2/favicons?domain=${st.domain}&sz=128` : undefined, price: null, change24h: null, change7d: null };
  try {
    const res = await fetch(`/api/quote?symbol=${encodeURIComponent(st.ticker)}`);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    return { ...empty, price: data.price, change24h: data.change24h, change7d: data.change7d };
  } catch {
    return empty;
  }
}

const fmtPrice = (n: number | null) =>
  n === null ? "N/A" : n.toLocaleString("en-US", { style: "currency", currency: "USD" });

function Change({ label, value }: { label: string; value: number | null }) {
  if (value === null) return <span className="text-zinc-500">{label} N/A</span>;
  const up = value >= 0;
  return (
    <span className={up ? "text-emerald-400" : "text-rose-400"}>
      {label} {up ? "+" : ""}
      {value.toFixed(2)}%
    </span>
  );
}

const actionColor: Record<string, string> = {
  BUY: "bg-emerald-500",
  HOLD: "bg-amber-500",
  TRIM: "bg-rose-500",
};

export default function Home() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [budget, setBudget] = useState(10000);
  const [risk, setRisk] = useState("Moderate");
  const [horizon, setHorizon] = useState("1-3 Years");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoadingPrices(true);
    const [crypto, stocks] = await Promise.all([
      fetchCrypto(),
      Promise.all(STOCKS.map(fetchStock)),
    ]);
    setAssets([...crypto, ...stocks]);
    setLoadingPrices(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  async function analyze() {
    setAnalyzing(true);
    setError(null);
    setAnalysis(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assets, riskTolerance: risk, horizon, budget }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setAnalysis(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setAnalyzing(false);
    }
  }

  const input =
    "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 outline-none focus:border-indigo-500";

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold">Paper Trader AI</h1>
          <p className="text-zinc-400">Simulated multi-asset analysis. No real trades.</p>
        </header>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Live Prices</h2>
            <button
              onClick={refresh}
              disabled={loadingPrices}
              className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800 disabled:opacity-50"
            >
              {loadingPrices ? "Refreshing..." : "Refresh Prices"}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {assets.map((a) => (
              <div key={a.symbol} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold">
                    {a.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.image} alt="" className="h-7 w-7 rounded-full" />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-sm">
                        {a.icon ?? "📈"}
                      </span>
                    )}
                    {a.name}
                  </span>
                  <span className="text-xs text-zinc-500">{a.symbol}</span>
                </div>
                <div className="mt-2 text-2xl font-bold">{fmtPrice(a.price)}</div>
                <div className="mt-1 flex gap-3 text-sm">
                  <Change label="24h" value={a.change24h} />
                  <Change label="7d" value={a.change7d} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <h2 className="text-xl font-semibold">Simulation Settings</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-sm">
              <span className="text-zinc-400">Simulated Budget ($)</span>
              <input
                type="number"
                min={1}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className={input}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-zinc-400">Risk Tolerance</span>
              <select value={risk} onChange={(e) => setRisk(e.target.value)} className={input}>
                <option>Conservative</option>
                <option>Moderate</option>
                <option>Aggressive</option>
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-zinc-400">Time Horizon</span>
              <select value={horizon} onChange={(e) => setHorizon(e.target.value)} className={input}>
                <option>1-3 Months</option>
                <option>1-3 Years</option>
                <option>5+ Years</option>
              </select>
            </label>
          </div>
          <button
            onClick={analyze}
            disabled={analyzing || assets.length === 0 || !(budget > 0)}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium hover:bg-indigo-500 disabled:opacity-50"
          >
            {analyzing ? "Analyzing..." : "Analyze & Suggest (Paper Trade)"}
          </button>
          {error && <p className="text-sm text-rose-400">{error}</p>}
        </section>

        {analysis && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-5">
                <div className="text-xs uppercase tracking-wide text-emerald-400">Top Buy</div>
                <div className="mt-1 text-xl font-bold">
                  {analysis.topBuy.name} ({analysis.topBuy.symbol})
                </div>
                <div className="text-sm text-emerald-300">
                  Confidence: {analysis.topBuy.confidence}%
                </div>
                <p className="mt-2 text-sm text-zinc-300">{analysis.topBuy.reason}</p>
              </div>
              <div className="rounded-xl border border-rose-700/50 bg-rose-950/30 p-5">
                <div className="text-xs uppercase tracking-wide text-rose-400">Avoid / Trim</div>
                <div className="mt-1 text-xl font-bold">
                  {analysis.topAvoidOrSell.name} ({analysis.topAvoidOrSell.symbol})
                </div>
                <p className="mt-2 text-sm text-zinc-300">{analysis.topAvoidOrSell.reason}</p>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <h3 className="font-semibold">Suggested Allocation</h3>
              {analysis.allocation.map((a) => (
                <div key={a.symbol} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>
                      {a.symbol}{" "}
                      <span className={a.action === "TRIM" ? "text-rose-400" : a.action === "BUY" ? "text-emerald-400" : "text-amber-400"}>
                        · {a.action}
                      </span>
                    </span>
                    <span>{a.percentage}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full ${actionColor[a.action] ?? "bg-indigo-500"}`}
                      style={{ width: `${Math.min(100, Math.max(a.percentage, 2))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="text-zinc-300">{analysis.summary}</p>
            <p className="text-xs text-zinc-500">{analysis.disclaimer}</p>
          </section>
        )}
      </div>
    </main>
  );
}
