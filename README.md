# Paper Trader AI

Simulated multi-asset analyzer built with Next.js (App Router) and Gemini. No real trades.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` (get one at https://aistudio.google.com/apikey).
3. `npm run dev`, then open http://localhost:3000.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it at https://vercel.com/new.
3. Add `GEMINI_API_KEY` under Project Settings > Environment Variables.
4. Deploy.

## Notes

- Crypto, gold and silver proxies come from CoinGecko. The S&P 500 uses Yahoo Finance through the server route `/api/quote` (Yahoo blocks direct browser calls with CORS) and shows N/A if unavailable.
- Educational simulation only, not financial advice.
