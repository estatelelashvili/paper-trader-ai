import { NextResponse } from "next/server";

const ALLOWED = new Set(["^GSPC", "TSLA", "SPCX", "AAPL", "NVDA", "KO", "XOM"]);

export async function GET(req: Request) {
  const symbol = new URL(req.url).searchParams.get("symbol") ?? "";
  if (!ALLOWED.has(symbol)) {
    return NextResponse.json({ error: "Unsupported symbol." }, { status: 400 });
  }
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=7d&interval=1d`,
      { headers: { "User-Agent": "Mozilla/5.0" }, cache: "no-store" },
    );
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const result = data.chart.result[0];
    const closes: number[] = result.indicators.quote[0].close.filter(
      (n: number | null) => typeof n === "number",
    );
    const price: number = result.meta.regularMarketPrice ?? closes[closes.length - 1];
    const prev = closes.length > 1 ? closes[closes.length - 2] : null;
    const first = closes.length > 0 ? closes[0] : null;
    return NextResponse.json({
      price,
      change24h: prev ? ((price - prev) / prev) * 100 : null,
      change7d: first ? ((price - first) / first) * 100 : null,
    });
  } catch {
    return NextResponse.json({ error: "Quote unavailable." }, { status: 502 });
  }
}
