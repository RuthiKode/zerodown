export type RiskTier = "low" | "medium" | "high";

export interface ActuarialBreakdown {
  claimProbability: number;
  averagePayout: number;
  expectedLoss: number;
  riskLoading: number;
  expenseLoad: number;
  reserveContribution: number;
  safetyMargin: number;
  grossPremium: number;
  lossRatioTarget: number;
  coverageUtilization: number;
}

export interface PremiumResult {
  riskTier: RiskTier;
  weeklyPremium: number;
  maxCoverage: number;
  trustScore: number;
  actuarialBreakdown: ActuarialBreakdown;
}

const BASE_CLAIM_PROBABILITY: Record<RiskTier, number> = {
  low: 0.08,
  medium: 0.18,
  high: 0.32,
};

const BASE_AVG_PAYOUT: Record<RiskTier, number> = {
  low: 700,
  medium: 1050,
  high: 1600,
};

const MAX_COVERAGE_BY_TIER: Record<RiskTier, number> = {
  low: 1000,
  medium: 1500,
  high: 2000,
};

const RISK_LOAD_FACTOR = 0.2;
const EXPENSE_LOAD_FACTOR = 0.12;
const RESERVE_CONTRIBUTION_FACTOR = 0.08;
const SAFETY_MARGIN_FACTOR = 0.15;
const MIN_PREMIUM = 20;

const HIGH_RISK_ZONES = ["koramangala", "indiranagar", "bandra", "andheri", "connaught place"];
const MEDIUM_RISK_ZONES = ["whitefield", "electronic city", "thane", "noida", "gurgaon"];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function hashString(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function unitFromSeed(seed: string) {
  return hashString(seed) / 0xffffffff;
}

function deriveRiskTier(zone: string, platform: string, avgEarnings: number): RiskTier {
  const zl = zone.toLowerCase();
  if (HIGH_RISK_ZONES.some((candidate) => zl.includes(candidate))) return "high";
  if (MEDIUM_RISK_ZONES.some((candidate) => zl.includes(candidate))) return "medium";

  const fallbackSeed = `${zl}|${platform.toLowerCase()}|${Math.round(avgEarnings)}`;
  return unitFromSeed(fallbackSeed) > 0.75 ? "medium" : "low";
}

function deriveTrustScore(zone: string, platform: string, avgEarnings: number, riskTier: RiskTier) {
  const zl = zone.toLowerCase();
  const pl = platform.toLowerCase();
  const earnings = Number.isFinite(avgEarnings) ? avgEarnings : 0;
  const seed = `${zl}|${pl}|${Math.round(earnings)}|${riskTier}`;
  const seedUnit = unitFromSeed(seed);
  const platformUnit = unitFromSeed(pl);
  const earningsUnit = clamp((earnings - 200) / 1200, 0, 1);
  const riskPenalty = riskTier === "high" ? 10 : riskTier === "medium" ? 4 : 0;
  const trustBase = 72 + seedUnit * 18;
  const trust = trustBase + earningsUnit * 4 + (platformUnit - 0.5) * 4 - riskPenalty;
  return Math.round(clamp(trust, 50, 98));
}

function adjustProbabilityForTrust(baseProb: number, trustScore: number) {
  const normalised = clamp((trustScore - 72) / 23, -1, 1);
  return Math.max(0.01, baseProb * (1 - normalised * 0.1));
}

export function calculatePremium(
  zone: string,
  platform: string,
  avgEarnings: number,
  predictedProbability?: number
): PremiumResult {
  const earnings = Number.isFinite(avgEarnings) ? avgEarnings : 0;
  const riskTier = deriveRiskTier(zone, platform, earnings);
  const trustScore = deriveTrustScore(zone, platform, earnings, riskTier);
  const rawProbability = predictedProbability ?? BASE_CLAIM_PROBABILITY[riskTier];
  const claimProbability = adjustProbabilityForTrust(rawProbability, trustScore);
  const earningsBasedPayout = earnings * 0.7 * 1.5;
  const avgPayout = Math.max(earningsBasedPayout, BASE_AVG_PAYOUT[riskTier]);
  const expectedLoss = claimProbability * avgPayout;
  const riskLoading = expectedLoss * RISK_LOAD_FACTOR;
  const expenseLoad = expectedLoss * EXPENSE_LOAD_FACTOR;
  const reserveContribution = expectedLoss * RESERVE_CONTRIBUTION_FACTOR;
  const safetyMargin =
    (expectedLoss + riskLoading + expenseLoad + reserveContribution) * SAFETY_MARGIN_FACTOR;
  const grossPremium =
    expectedLoss + riskLoading + expenseLoad + reserveContribution + safetyMargin;
  const weeklyPremium = Math.max(MIN_PREMIUM, Math.round(grossPremium));

  return {
    riskTier,
    weeklyPremium,
    maxCoverage: MAX_COVERAGE_BY_TIER[riskTier],
    trustScore,
    actuarialBreakdown: {
      claimProbability: Number(claimProbability.toFixed(4)),
      averagePayout: Number(avgPayout.toFixed(2)),
      expectedLoss: Number(expectedLoss.toFixed(2)),
      riskLoading: Number(riskLoading.toFixed(2)),
      expenseLoad: Number(expenseLoad.toFixed(2)),
      reserveContribution: Number(reserveContribution.toFixed(2)),
      safetyMargin: Number(safetyMargin.toFixed(2)),
      grossPremium: Number(grossPremium.toFixed(2)),
      lossRatioTarget: Number((expectedLoss / weeklyPremium).toFixed(4)),
      coverageUtilization: Number((avgPayout / MAX_COVERAGE_BY_TIER[riskTier]).toFixed(4)),
    },
  };
}

