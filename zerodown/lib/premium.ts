export type RiskTier = "low" | "medium" | "high";

// Shared deterministic premium logic (safe for server + client).
export function calculatePremium(
  zone: string,
  platform: string,
  avgEarnings: number
): {
  riskTier: RiskTier;
  weeklyPremium: number;
  maxCoverage: number;
  trustScore: number;
} {
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

  const hashString = (input: string) => {
    // Deterministic 32-bit hash (FNV-1a style). No randomness.
    let hash = 2166136261;
    for (let i = 0; i < input.length; i++) {
      hash ^= input.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  };

  const unitFromHash = (h: number) => h / 0xffffffff;

  const highRiskZones = ["koramangala", "indiranagar", "bandra", "andheri", "connaught place"];
  const medRiskZones = ["whitefield", "electronic city", "thane", "noida", "gurgaon"];

  const zl = zone.toLowerCase();
  const pl = platform.toLowerCase();
  const earnings = Number.isFinite(avgEarnings) ? avgEarnings : 0;

  const seed = `${zl}|${pl}|${Math.round(earnings)}`;
  const seedUnit = unitFromHash(hashString(seed));
  const platformUnit = unitFromHash(hashString(pl));
  const earningsUnit = clamp((earnings - 200) / 1200, 0, 1);

  let riskTier: RiskTier = "low";
  if (highRiskZones.some((z) => zl.includes(z))) riskTier = "high";
  else if (medRiskZones.some((z) => zl.includes(z))) riskTier = "medium";
  else {
    // Deterministic fallback so premium/trust are stable across re-renders.
    riskTier = seedUnit > 0.75 ? "medium" : "low";
  }

  // Slight deterministic bump to high-risk for some medium-fallback cases.
  if (riskTier === "medium" && seedUnit < 0.07) riskTier = "high";

  const tierMap: Record<RiskTier, { premium: number; maxCoverage: number }> = {
    low: { premium: 25, maxCoverage: 1000 },
    medium: { premium: 38, maxCoverage: 1500 },
    high: { premium: 55, maxCoverage: 2000 },
  };

  const riskPenalty = riskTier === "high" ? 10 : riskTier === "medium" ? 4 : 0;
  const trustBase = 72 + seedUnit * 18; // ~72..90
  const trust = trustBase + earningsUnit * 4 + (platformUnit - 0.5) * 4 - riskPenalty;
  const trustScore = Math.round(clamp(trust, 50, 98));

  const { premium: weeklyPremium, maxCoverage } = tierMap[riskTier];
  return { riskTier, weeklyPremium, maxCoverage, trustScore };
}

