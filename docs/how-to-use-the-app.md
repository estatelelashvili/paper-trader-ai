# How to Use the AI Trader App

Paper Trader AI shows live prices for 12 assets and asks Gemini for a simulated paper-trading suggestion.
Nothing here is real trading or financial advice.

## 1. Start the app

1. Run `npm install` once.
2. Put your Gemini key in `.env.local`: `GEMINI_API_KEY=your_key` (get one at https://aistudio.google.com/apikey).
3. Run `npm run dev` and open http://localhost:3000.

## 2. Read the price cards

Each card shows a logo, name, current price, and the 24-hour and 7-day change (green up, red down).

| Group | Assets | Source |
| --- | --- | --- |
| Crypto | Bitcoin, Ethereum, Solana | CoinGecko |
| Metals (proxies) | Gold (PAXG), Silver (KAG) | CoinGecko |
| Stocks and index | S&P 500, Tesla, SpaceX, Apple, NVIDIA, Coca-Cola, ExxonMobil | Yahoo Finance via `/api/quote` |

- **Refresh Prices** reloads every card.
- `N/A` means that source failed to answer; the rest of the page keeps working.

## 3. Set your simulation

- **Simulated Budget ($)**: the pretend amount to invest.
- **Risk Tolerance**: Conservative, Moderate or Aggressive.
- **Time Horizon**: 1-3 Months, 1-3 Years or 5+ Years.

## 4. Get a suggestion

Click **Analyze & Suggest (Paper Trade)**. After a few seconds you get:

- **Top Buy**: the best pick with a confidence score and the reason.
- **Avoid / Trim**: the asset to avoid or reduce, with the reason.
- **Suggested Allocation**: a bar per asset. The percentage is the share of your budget; the label is the action (BUY green, HOLD amber, TRIM red). Percentages add up to 100%.
- **Summary** and **disclaimer** at the bottom.

## Glossary

- **BUY**: put money into it. **HOLD**: keep what you have. **TRIM**: reduce or sell part of it.
- **Confidence**: how sure the AI is about the Top Buy (0-100%). It is not a guarantee.
- **S&P 500**: an index of 500 large US companies.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "GEMINI_API_KEY is not set" | Add the key to `.env.local`, restart `npm run dev` |
| Analyze returns an error | Gemini may be busy; wait a moment and click again |
| Cards show N/A | The price source is rate limited; click **Refresh Prices** later |
