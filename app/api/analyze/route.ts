import { NextResponse } from "next/server";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

type AnalyzeBody = {
  assets?: unknown;
  riskTolerance?: unknown;
  horizon?: unknown;
  budget?: unknown;
};

const RISK = ["Conservative", "Moderate", "Aggressive"];
const HORIZON = ["1-3 Months", "1-3 Years", "5+ Years"];

const responseSchema = {
  type: "OBJECT",
  properties: {
    topBuy: {
      type: "OBJECT",
      properties: {
        symbol: { type: "STRING" },
        name: { type: "STRING" },
        confidence: { type: "NUMBER" },
        reason: { type: "STRING" },
      },
      required: ["symbol", "name", "confidence", "reason"],
    },
    topAvoidOrSell: {
      type: "OBJECT",
      properties: {
        symbol: { type: "STRING" },
        name: { type: "STRING" },
        reason: { type: "STRING" },
      },
      required: ["symbol", "name", "reason"],
    },
    allocation: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          symbol: { type: "STRING" },
          percentage: { type: "NUMBER" },
          action: { type: "STRING", enum: ["BUY", "HOLD", "TRIM"] },
        },
        required: ["symbol", "percentage", "action"],
      },
    },
    summary: { type: "STRING" },
    disclaimer: { type: "STRING" },
  },
  required: ["topBuy", "topAvoidOrSell", "allocation", "summary", "disclaimer"],
};

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_key_here") {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not set on the server." },
      { status: 500 },
    );
  }

  let body: AnalyzeBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { assets, riskTolerance, horizon, budget } = body;
  if (!Array.isArray(assets) || assets.length === 0) {
    return NextResponse.json({ error: "assets must be a non-empty array." }, { status: 400 });
  }
  if (typeof riskTolerance !== "string" || !RISK.includes(riskTolerance)) {
    return NextResponse.json({ error: "Invalid riskTolerance." }, { status: 400 });
  }
  if (typeof horizon !== "string" || !HORIZON.includes(horizon)) {
    return NextResponse.json({ error: "Invalid horizon." }, { status: 400 });
  }
  const budgetNum = Number(budget);
  if (!Number.isFinite(budgetNum) || budgetNum <= 0) {
    return NextResponse.json({ error: "budget must be a positive number." }, { status: 400 });
  }

  const prompt = `You are a simulated paper-trading quantitative analyst. No real trades are made.
Simulated budget: $${budgetNum}
Risk tolerance: ${riskTolerance}
Time horizon: ${horizon}
Current market snapshot (JSON): ${JSON.stringify(assets).slice(0, 8000)}

Choose the single best asset to buy (topBuy, confidence 0-100) and the single asset to avoid or sell (topAvoidOrSell).
Return an allocation that includes EVERY provided asset exactly once, using its symbol (use 0 percentage with action TRIM for assets you would avoid); each action is BUY, HOLD or TRIM and percentages must sum to exactly 100.
Write a concise 2-3 sentence summary. The disclaimer must state this is simulated paper-trading analysis only, not financial advice.`;

  try {
    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.4,
        },
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      return NextResponse.json(
        { error: `Gemini request failed (${res.status}).`, detail: detail.slice(0, 500) },
        { status: 502 },
      );
    }

    const data = await res.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return NextResponse.json({ error: "Empty response from Gemini." }, { status: 502 });
    }

    return NextResponse.json(JSON.parse(text));
  } catch (err) {
    return NextResponse.json(
      { error: "Analysis failed.", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
