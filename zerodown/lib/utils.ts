/**
 * Shared utility helpers for ZeroDown.
 * Centralises deterministic hash functions previously duplicated across pages.
 */

/** FNV-1a style 32-bit deterministic hash — no randomness, safe server+client. */
export function hashStringToU32(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Maps a string to a float in [0, 1] deterministically. */
export function hashToUnit(input: string): number {
  return hashStringToU32(input) / 0xffffffff;
}

/** Generates a stable claim ID from a seed string. */
export function makeClaimId(seed: string): string {
  const suffix = hashStringToU32(seed).toString(36).toUpperCase().padStart(7, "0").slice(0, 7);
  return `CLM-${suffix}`;
}

/** Generates a stable policy ID from a seed string. */
export function makePolicyId(seed: string): string {
  const suffix = hashStringToU32(seed).toString(36).toUpperCase().padStart(8, "0").slice(0, 8);
  return `ZD-${suffix}`;
}

/**
 * Returns a deterministic fraud score in [0.02, 0.14] — always below the 0.75 threshold
 * for demo scenarios so claims always pass.
 */
export function fraudScoreFromSeed(seed: string): number {
  const score = 0.02 + hashToUnit(seed) * 0.12;
  return Number(score.toFixed(2));
}

/** Returns a greeting based on the current hour. */
export function timeOfDayGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
