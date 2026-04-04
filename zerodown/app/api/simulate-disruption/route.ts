import { NextResponse } from "next/server";

type DisruptionInput = {
  type: string;
  severity: "moderate" | "high" | "severe";
  value: string;
  zone: string;
  incomeProtected: number;
  excluded?: boolean;
  exclusionReason?: string;
};

function hashStringToU32(input: string) {
  // Deterministic 32-bit FNV-1a style hash.
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function fraudScoreFromSeed(seed: string) {
  // Keep it in demo-safe range 0.02..0.14
  const unit = hashStringToU32(seed) / 0xffffffff;
  const score = 0.02 + unit * 0.12;
  return Number(score.toFixed(2));
}

function makeClaimId(seed: string) {
  const suffix = hashStringToU32(seed).toString(36).toUpperCase().padStart(7, "0").slice(0, 7);
  return `CLM-${suffix}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { disruption: DisruptionInput; workerZone?: string };
    const d = body.disruption;
    const zone = body.workerZone || d.zone;

    const seed = `${d.type}|${zone}|${d.value}|${d.incomeProtected}`;
    const fraudScore = fraudScoreFromSeed(seed);
    const claimId = makeClaimId(seed);

    const detectedAt = new Date().toLocaleString("en-IN");

    const activeDisruption = {
      type: d.type,
      severity: d.severity,
      zone,
      detectedAt: new Date().toLocaleTimeString("en-IN"),
      value: d.value,
      // Stored as string in UI; we map icon on client by type later.
      icon: d.type,
    };

    const claim = {
      id: claimId,
      trigger: d.type,
      triggerTime: detectedAt,
      incomeProtected: d.incomeProtected,
      status: d.excluded ? ("approved" as const) : ("processing" as const),
      fraudScore,
      exclusionReason: d.exclusionReason,
    };

    return NextResponse.json({ activeDisruption, claim });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}

