import { expect, test } from "@playwright/test";

const valid = {
  assets: [{ symbol: "BTC", price: 50000 }],
  riskTolerance: "Moderate",
  horizon: "1-3 Years",
  budget: 10000,
};

// Every case below fails validation, so the route never calls Gemini.
test.describe("POST /api/analyze validation", () => {
  test("rejects a non-JSON body", async ({ request }) => {
    const res = await request.post("/api/analyze", {
      headers: { "Content-Type": "application/json" },
      data: "not json",
    });
    expect(res.status()).toBe(400);
  });

  const cases: [string, Record<string, unknown>][] = [
    ["empty assets", { ...valid, assets: [] }],
    ["missing assets", { ...valid, assets: undefined }],
    ["invalid riskTolerance", { ...valid, riskTolerance: "YOLO" }],
    ["invalid horizon", { ...valid, horizon: "10 minutes" }],
    ["zero budget", { ...valid, budget: 0 }],
    ["negative budget", { ...valid, budget: -5 }],
    ["non-numeric budget", { ...valid, budget: "lots" }],
  ];

  for (const [name, data] of cases) {
    test(`rejects ${name}`, async ({ request }) => {
      const res = await request.post("/api/analyze", { data });
      expect(res.status()).toBe(400);
      expect(await res.json()).toHaveProperty("error");
    });
  }
});

test("GET /api/quote rejects an unsupported symbol", async ({ request }) => {
  const res = await request.get("/api/quote?symbol=EVIL");
  expect(res.status()).toBe(400);
});
