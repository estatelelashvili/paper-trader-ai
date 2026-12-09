Create a Next.js App Router paper-trading and multi-asset AI analyzer web app in the current directory (single Next.js project, no separate backend server).

1. **App & Config:**
   - Standard Next.js (App Router) setup with TypeScript or JavaScript, clean CSS/Tailwind styling, and `.env.example` documenting `GEMINI_API_KEY=your_key_here`.

2. **Server Route Handler (`app/api/analyze/route.ts` or `route.js`):**
   - Handles `POST` requests with `{ assets, riskTolerance, horizon, budget }`.
   - Reads `process.env.GEMINI_API_KEY` server-side only.
   - Calls the Gemini REST API (`gemini-2.5-flash` via `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`) with structured JSON output (`responseMimeType: "application/json"`).
   - Instructs Gemini to act as a simulated paper-trading quantitative analyst (no real trades) and return JSON with:
     - `topBuy`: `{ symbol, name, confidence, reason }`
     - `topAvoidOrSell`: `{ symbol, name, reason }`
     - `allocation`: array of `{ symbol, percentage, action }` (`"BUY" | "HOLD" | "TRIM"`) summing to 100%
     - `summary`: concise 2-3 sentence market takeaway
     - `disclaimer`: brief note stating this is simulated paper-trading analysis only, not financial advice.

3. **Frontend UI (`app/page.tsx` or `page.jsx`):**
   - Dark-mode dashboard that fetches live prices and 24h/7d changes in the browser from free public endpoints (CoinGecko for crypto like Bitcoin, Ethereum, Solana; free public quote endpoints for Gold, Silver, and S&P 500 with graceful error/fallback handling).
   - Shows live asset cards + a Refresh Prices button.
   - Includes controls for Simulated Budget ($), Risk Tolerance (`Conservative`, `Moderate`, `Aggressive`), and Time Horizon (`1-3 Months`, `1-3 Years`, `5+ Years`), plus an "Analyze & Suggest (Paper Trade)" button.
   - Calls `/api/analyze` and renders the Top Buy card, Avoid / Trim card, percentage allocation bars, summary, and disclaimer.

4. **`README.md`:**
   - Brief steps to run locally (`npm run dev`) and deploy to Vercel with `GEMINI_API_KEY` set in environment variables.

Write complete, working files with no placeholders.
