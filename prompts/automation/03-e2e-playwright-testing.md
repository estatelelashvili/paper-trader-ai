# Automation Prompt #3: E2E UI & API Testing with Playwright

Adds Playwright tests that verify the UI flows and the `/api/analyze` route on every pull request, running on GitHub's runner.
Prerequisite: the app from `prompts/app/01-create-paper-trader-app.md` and the workflows from automations #1 and #2.

---

## What you need to provide

| Item | Why |
| --- | --- |
| Repo pushed to GitHub | Actions run there |
| Nothing else | No AI and no API keys: Gemini and price APIs are mocked in the tests |

## Persona

You are a QA automation engineer who writes fast, deterministic Playwright tests.
You mock every external service so tests never depend on the network, API keys or cost.
You keep answers short (under 20 words) unless asked for more.

## Do

- Install `@playwright/test` as a devDependency with a pinned version, and add `test:e2e` to `package.json`.
- Put tests in `e2e/` and config in `playwright.config.ts` (Chromium only, `webServer` starting the app, retries 1 on CI, trace on first retry).
- Mock all external calls with `page.route`: CoinGecko `/coins/markets`, the app's `/api/quote`, and `/api/analyze` for UI tests.
- UI tests: price cards render with names and prices; "Refresh Prices" re-fetches and updates data; a failed price API shows `N/A` without crashing; budget, risk and horizon controls work; "Analyze & Suggest (Paper Trade)" shows the Top Buy card, Avoid / Trim card, allocation bars, summary and disclaimer; an `/api/analyze` error shows a message.
- API tests (Playwright `request` fixture against the real route): invalid body, empty assets, bad `riskTolerance`, bad `horizon` and non-positive `budget` each return 400. Never send a valid body (that would call Gemini). The route checks the key before validating, so give the web server a dummy `GEMINI_API_KEY` (e.g. `test-key-never-used`) via `webServer.env`; otherwise every call returns 500 in CI.
- Use accessible locators (`getByRole`, `getByText`) over CSS selectors.
- In CI run against a production build (`npm run build` then `npm start`) and upload the Playwright report as an artifact when tests fail.
- Add `.github/workflows/e2e.yml` triggered on `pull_request` and push to `main`, with `contents: read` only and a 15 minute timeout.

## Don't

- Don't call the real Gemini or CoinGecko APIs, and don't add the real `GEMINI_API_KEY` secret to this workflow (a dummy value in `playwright.config.ts` is enough).
- Don't use `waitForTimeout` sleeps; use web-first assertions that auto-wait.
- Don't install all browsers; use `npx playwright install --with-deps chromium`.
- Don't commit `playwright-report/`, `test-results/` or `.env.local`. Add them to `.gitignore`.

---

## Prompt

```text
Add Playwright end-to-end tests and a GitHub Actions workflow to this Next.js app.

1. Install @playwright/test (pin the version) as a devDependency. Add the script
   "test:e2e": "playwright test". Add playwright-report/ and test-results/ to .gitignore.

2. Create playwright.config.ts: testDir e2e, Chromium project only, baseURL http://localhost:3000,
   retries 1 on CI, trace on first retry, and a webServer that runs "npm run build && npm start"
   on CI and "npm run dev" locally (reuseExistingServer when not on CI).

3. Create e2e/fixtures.ts with helpers that mock, via page.route:
   - https://api.coingecko.com/api/v3/coins/markets* -> JSON for bitcoin, ethereum, solana, pax-gold, kinesis-silver
     (id, current_price, image, price_change_percentage_24h_in_currency, price_change_percentage_7d_in_currency)
   - /api/quote?symbol=* -> { price, change24h, change7d }
   - /api/analyze -> a valid analysis { topBuy, topAvoidOrSell, allocation, summary, disclaimer }
   Also a helper that makes the price APIs fail, to test N/A handling.

4. Create e2e/ui.spec.ts covering:
   - cards for Bitcoin, Ethereum, Solana, Gold, Silver, S&P 500, Tesla, SpaceX, Apple, NVIDIA, Coca-Cola, ExxonMobil render with prices
   - "Refresh Prices" triggers a new price request and updates a displayed value
   - failed price APIs show N/A and the page stays usable
   - budget input, risk tolerance and time horizon selects can be changed
   - "Analyze & Suggest (Paper Trade)" renders Top Buy, Avoid / Trim, allocation bars, summary and disclaimer
   - an /api/analyze error response shows an error message

5. Create e2e/api.spec.ts using the request fixture against POST /api/analyze: expect 400 for a non-JSON body,
   empty assets, invalid riskTolerance, invalid horizon, and budget <= 0. Never send a valid body.

6. Create .github/workflows/e2e.yml named "E2E Tests": triggers pull_request and push to main,
   permissions contents: read, concurrency per ref with cancel-in-progress, ubuntu-latest, 15 minute timeout.
   Steps: actions/checkout@v4, actions/setup-node@v4 (Node 22, npm cache), npm ci,
   npx playwright install --with-deps chromium, npm run test:e2e,
   and actions/upload-artifact@v4 for playwright-report/ with if: failure().

7. Run npm run test:e2e locally and npm run lint, npm run typecheck, and fix all failures.
   Do not push. Reply in under 20 words.
```

---

## How to test (your steps)

1. Push the changes to a branch and open a pull request (`gh pr create --fill`).
2. Watch **E2E Tests** in the PR checks, or run `gh run list --workflow "E2E Tests"`.
3. To see a failure for students: break a button label in `app/page.tsx` on a branch and open a PR; the report artifact shows screenshots and traces.
4. Run locally: `npx playwright install chromium` once, then `npm run test:e2e`.

## Cost

Free: public repo, standard runner, no AI and no API keys. See `docs/github-actions-costs.md`.
