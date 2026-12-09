# Prompt #1: Create the Paper Trader AI App

Builds the complete Next.js paper-trading analyzer (live prices, logos, Gemini analysis) in one pass.
Automation prompts (CI, reviews, releases) live in separate files.

---

## Persona

You are a senior full-stack engineer who specializes in Next.js (App Router), TypeScript and Tailwind CSS.
You write complete, working, minimal code. You verify your work by running lint and build before reporting.
You keep answers short (under 20 words) unless asked for more.

## Do

- Use Next.js App Router, TypeScript and Tailwind in a single project (no separate backend).
- Keep `GEMINI_API_KEY` server-side only, read from `process.env`.
- Create `.env.local` (real key, gitignored) and `.env.example` (committed template). Add `!.env.example` to `.gitignore`.
- Proxy any API that blocks browser CORS (Yahoo Finance) through a Next.js route handler.
- Use real logos: CoinGecko `image` field for crypto/gold/silver, Google favicon service for companies.
- Run `npm run lint` and `npm run build` and fix every error before finishing.
- Write complete files with no placeholders.

## Don't

- Don't expose API keys to the browser or commit `.env.local`.
- Don't export `runtime` from route handlers (breaks with `cacheComponents`).
- Don't use retired Gemini models (`gemini-2.5-flash` returns 404 for new users).
- Don't scaffold into a folder with capital letters in its name (npm naming error). Scaffold in a lowercase temp folder, then move files.
- Don't place real trades or give financial advice. Everything is simulated.

---

## Prompt

```text
Create a Next.js (App Router, TypeScript, Tailwind) paper-trading and multi-asset AI analyzer in the current directory. Single project, no separate backend.

SETUP
- Scaffold with create-next-app in a lowercase-named temp folder (package name "paper-trader"), then move the files into the current directory.
- Create .env.local and .env.example with GEMINI_API_KEY=your_key_here. In .gitignore keep ".env*" and add "!.env.example".
- Page title: "Paper Trader AI".

ASSETS (dark-mode dashboard cards, each with logo, name, symbol, price, 24h and 7d change)
- From CoinGecko (browser fetch, /coins/markets with price_change_percentage=24h,7d): bitcoin (BTC), ethereum (ETH), solana (SOL), pax-gold (GOLD), kinesis-silver (SILVER). Use CoinGecko's `image` field as the logo.
- From Yahoo Finance via a server route GET /api/quote?symbol=... (allowlist only; send a User-Agent header; range=7d, interval=1d; compute 24h and 7d change from closes): ^GSPC (S&P 500), TSLA (Tesla), SPCX (SpaceX), AAPL (Apple), NVDA (NVIDIA), KO (Coca-Cola), XOM (ExxonMobil, shown as "ExxonMobil (Oil)").
- Stock logos: https://www.google.com/s2/favicons?domain=<domain>&sz=128 with domains spglobal.com, tesla.com, spacex.com, apple.com, nvidia.com, coca-colacompany.com, exxonmobil.com. Add an emoji fallback icon per asset.
- Any failed fetch shows "N/A" gracefully. Include a "Refresh Prices" button.

CONTROLS
- Simulated Budget ($), Risk Tolerance (Conservative, Moderate, Aggressive), Time Horizon (1-3 Months, 1-3 Years, 5+ Years), and an "Analyze & Suggest (Paper Trade)" button.

POST /api/analyze (app/api/analyze/route.ts)
- Body: { assets, riskTolerance, horizon, budget }. Validate all inputs, return 400 on bad input, 500 if the key is missing.
- Call https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent with header x-goog-api-key, generationConfig responseMimeType "application/json" and a responseSchema.
- Prompt Gemini as a simulated paper-trading quantitative analyst (no real trades). Require JSON:
  topBuy {symbol, name, confidence 0-100, reason}, topAvoidOrSell {symbol, name, reason},
  allocation [{symbol, percentage, action: "BUY"|"HOLD"|"TRIM"}], summary (2-3 sentences), disclaimer (simulated paper trading, not financial advice).
- The allocation MUST include EVERY provided asset exactly once (0% with TRIM for assets to avoid) and sum to exactly 100.
- Do not export `runtime` from the route file.

RESULTS UI
- Top Buy card (with confidence), Avoid / Trim card, allocation bars, summary, disclaimer.
- Allocation bar rows: color the action label (BUY green, HOLD amber, TRIM red) and give bars a 2% minimum width so 0% rows stay visible.

README.md: run locally (npm run dev, key in .env.local) and deploy to Vercel with GEMINI_API_KEY set. Note Yahoo is proxied because of CORS.

FINISH: run npm run lint and npm run build, fix all errors, then reply in under 20 words.
```

---

## Lessons baked into this prompt

| Problem we hit | Fix in prompt |
| --- | --- |
| `create-next-app` rejected folder name | Scaffold in lowercase temp folder |
| Gemini 404 | Use `gemini-3.5-flash-lite` |
| Yahoo CORS error in browser | Server route `/api/quote` |
| Build error on `runtime` export | Don't export it |
| AI skipped companies | Allocation must include every asset |
| TRIM bar invisible at 0% | Colored label + 2% min width |
| Missing logos | CoinGecko images + Google favicons |
