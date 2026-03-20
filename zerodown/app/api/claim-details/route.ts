import { NextResponse } from "next/server";

function hashStringToUnit(input: string) {
  // Deterministic 32-bit hash -> [0..1].
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 0xffffffff;
}

function fraudScoreFromSeed(seed: string) {
  // Keep demo-safe range 0.02..0.14
  const unit = hashStringToUnit(seed);
  const score = 0.02 + unit * 0.12;
  return Number(score.toFixed(2));
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { claimId: string; trigger: string };
    const { claimId, trigger } = body;
    if (!claimId || !trigger) {
      return NextResponse.json({ error: "Missing claimId/trigger" }, { status: 400 });
    }

    const fraudScore = fraudScoreFromSeed(`${claimId}|${trigger}`);
    return NextResponse.json({ fraudScore });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

