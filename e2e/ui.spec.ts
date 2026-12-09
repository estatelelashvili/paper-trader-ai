import { expect, test } from "@playwright/test";
import { ASSET_NAMES, failPrices, mockAnalysis, mockPrices } from "./fixtures";

const card = (page: import("@playwright/test").Page, name: string) =>
  page.locator("div.rounded-xl").filter({ hasText: name }).first();

test("renders all asset cards with prices", async ({ page }) => {
  await mockPrices(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Paper Trader AI" })).toBeVisible();
  for (const name of ASSET_NAMES) {
    await expect(card(page, name)).toBeVisible();
  }
  await expect(card(page, "Bitcoin")).toContainText("$50,000.00");
  await expect(card(page, "Bitcoin")).toContainText("24h +1.50%");
  await expect(card(page, "Bitcoin")).toContainText("7d -2.50%");
  await expect(card(page, "Tesla")).toContainText("$200.00");
});

test("Refresh Prices fetches new data", async ({ page }) => {
  const state = { btc: 50000 };
  await mockPrices(page, state);
  await page.goto("/");
  await expect(card(page, "Bitcoin")).toContainText("$50,000.00");

  state.btc = 61000;
  await page.getByRole("button", { name: "Refresh Prices" }).click();
  await expect(card(page, "Bitcoin")).toContainText("$61,000.00");
});

test("shows N/A when price APIs fail and stays usable", async ({ page }) => {
  await failPrices(page);
  await page.goto("/");
  await expect(card(page, "Bitcoin")).toContainText("N/A");
  await expect(card(page, "Tesla")).toContainText("N/A");
  await expect(page.getByRole("button", { name: "Refresh Prices" })).toBeEnabled();
  await expect(page.getByLabel("Simulated Budget ($)")).toBeVisible();
});

test("controls can be changed and are sent to the analyze API", async ({ page }) => {
  await mockPrices(page);
  let body: Record<string, unknown> | undefined;
  await page.route("**/api/analyze", async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ json: mockAnalysis });
  });
  await page.goto("/");
  await expect(card(page, "Bitcoin")).toContainText("$50,000.00");

  await page.getByLabel("Simulated Budget ($)").fill("5000");
  await page.getByLabel("Risk Tolerance").selectOption("Aggressive");
  await page.getByLabel("Time Horizon").selectOption("5+ Years");
  await page.getByRole("button", { name: "Analyze & Suggest (Paper Trade)" }).click();

  await expect(page.getByText("Top Buy", { exact: true })).toBeVisible();
  expect(body).toMatchObject({ budget: 5000, riskTolerance: "Aggressive", horizon: "5+ Years" });
  expect(Array.isArray(body?.assets)).toBe(true);
});

test("Analyze shows top buy, avoid, allocation, summary and disclaimer", async ({ page }) => {
  await mockPrices(page);
  await page.route("**/api/analyze", (route) => route.fulfill({ json: mockAnalysis }));
  await page.goto("/");
  await expect(card(page, "Bitcoin")).toContainText("$50,000.00");
  await page.getByRole("button", { name: "Analyze & Suggest (Paper Trade)" }).click();

  await expect(page.getByText("Top Buy", { exact: true })).toBeVisible();
  await expect(page.getByText("Bitcoin (BTC)")).toBeVisible();
  await expect(page.getByText("Confidence: 82%")).toBeVisible();
  await expect(page.getByText("Avoid / Trim", { exact: true })).toBeVisible();
  await expect(page.getByText("Tesla (TSLA)")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Suggested Allocation" })).toBeVisible();
  await expect(page.getByText("60%")).toBeVisible();
  await expect(page.getByText("· TRIM")).toBeVisible();
  await expect(page.getByText(mockAnalysis.summary)).toBeVisible();
  await expect(page.getByText(mockAnalysis.disclaimer)).toBeVisible();
});

test("shows an error message when analyze fails", async ({ page }) => {
  await mockPrices(page);
  await page.route("**/api/analyze", (route) =>
    route.fulfill({ status: 500, json: { error: "Analysis failed." } }),
  );
  await page.goto("/");
  await expect(card(page, "Bitcoin")).toContainText("$50,000.00");
  await page.getByRole("button", { name: "Analyze & Suggest (Paper Trade)" }).click();
  await expect(page.getByText("Analysis failed.")).toBeVisible();
  await expect(page.getByText("Top Buy", { exact: true })).toHaveCount(0);
});
