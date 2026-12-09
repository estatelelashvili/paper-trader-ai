import type { Page } from "@playwright/test";

export const ASSET_NAMES = [
  "Bitcoin",
  "Ethereum",
  "Solana",
  "Gold (PAXG proxy)",
  "Silver (KAG proxy)",
  "S&P 500",
  "Tesla",
  "SpaceX",
  "Apple",
  "NVIDIA",
  "Coca-Cola",
  "ExxonMobil (Oil)",
];

export const mockAnalysis = {
  topBuy: { symbol: "BTC", name: "Bitcoin", confidence: 82, reason: "Strong momentum and adoption." },
  topAvoidOrSell: { symbol: "TSLA", name: "Tesla", reason: "Overextended valuation." },
  allocation: [
    { symbol: "BTC", percentage: 60, action: "BUY" },
    { symbol: "ETH", percentage: 30, action: "HOLD" },
    { symbol: "TSLA", percentage: 10, action: "TRIM" },
  ],
  summary: "Mock summary: favour crypto leaders.",
  disclaimer: "Mock disclaimer: simulated paper trading only, not financial advice.",
};

export type PriceState = { btc: number };

/** Mock every external price call. Returns a mutable state so tests can change prices before a refresh. */
export async function mockPrices(page: Page, state: PriceState = { btc: 50000 }) {
  // Logos are irrelevant to the tests; skip the network.
  await page.route(/google\.com\/s2\/favicons|coin-images\.coingecko\.com/, (r) => r.abort());

  await page.route("https://api.coingecko.com/api/v3/coins/markets*", (route) => {
    const row = (id: string, price: number) => ({
      id,
      current_price: price,
      image: "https://coin-images.coingecko.com/mock.png",
      price_change_percentage_24h_in_currency: 1.5,
      price_change_percentage_7d_in_currency: -2.5,
    });
    return route.fulfill({
      json: [
        row("bitcoin", state.btc),
        row("ethereum", 3000),
        row("solana", 150),
        row("pax-gold", 3700),
        row("kinesis-silver", 45),
      ],
    });
  });

  await page.route("**/api/quote?*", (route) =>
    route.fulfill({ json: { price: 200, change24h: 0.5, change7d: 1.25 } }),
  );
}

/** Make every price API fail. */
export async function failPrices(page: Page) {
  await page.route(/google\.com\/s2\/favicons|coin-images\.coingecko\.com/, (r) => r.abort());
  await page.route("https://api.coingecko.com/api/v3/coins/markets*", (r) => r.fulfill({ status: 500, body: "fail" }));
  await page.route("**/api/quote?*", (r) => r.fulfill({ status: 502, json: { error: "Quote unavailable." } }));
}
