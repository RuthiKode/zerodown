"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

import type { ActuarialBreakdown, RiskTier } from "@/lib/premium";
export type { RiskTier } from "@/lib/premium";
export { calculatePremium } from "@/lib/premium";

export interface PolicyExclusion {
  code: string;
  label: string;
  description: string;
}

export const STANDARD_EXCLUSIONS: PolicyExclusion[] = [
  { code: "EX_WAR", label: "War & Armed Conflict", description: "Losses arising from war, invasion, or civil armed conflict." },
  { code: "EX_TERROR", label: "Terrorism", description: "Losses directly caused by confirmed terrorist acts." },
  { code: "EX_NUCLEAR", label: "Nuclear / Radiological", description: "Any nuclear, radiological, or chemical warfare event." },
  { code: "EX_PANDEMIC", label: "Pandemic / Epidemic", description: "Income loss where the primary cause is a declared pandemic or epidemic." },
  { code: "EX_GOVT_ACTION", label: "Government Action", description: "Direct government seizure, nationalisation, or targeted regulatory ban." },
  { code: "EX_FORCE_MAJEURE", label: "Force Majeure", description: "Insurer-declared force majeure suspending all claims." },
  { code: "EX_HEALTH", label: "Health / Life / Accident", description: "Health, life, accident, or medical expenses are not covered." },
  { code: "EX_VEHICLE", label: "Vehicle Repair / Damage", description: "Mechanical breakdown, vehicle repair, or damage costs are not covered." },
];

export interface Worker {
  name: string;
  phone: string;
  platform: string;
  zone: string;
  city: string;
  avgDailyEarnings: number;
  trustScore: number;
  riskTier: RiskTier;
  weeklyPremium: number;
  maxCoverage: number;
  actuarialBreakdown?: ActuarialBreakdown;
}

export interface Policy {
  id: string;
  startDate: string;
  endDate: string;
  premium: number;
  coverage: number;
  status: "active" | "expired";
  exclusions: PolicyExclusion[];
  actuarialBreakdown?: ActuarialBreakdown;
}

export interface Claim {
  id: string;
  trigger: string;
  triggerTime: string;
  incomeProtected: number;
  status: "processing" | "approved" | "paid";
  fraudScore: number;
  paidAt?: string;
}

export interface DisruptionEvent {
  type: string;
  severity: "moderate" | "high" | "severe";
  zone: string;
  detectedAt: string;
  value: string;
  icon: string;
}

export function checkClaimExclusions(triggerType: string): {
  excluded: boolean;
  reason?: string;
  code?: string;
} {
  const excludedTriggers: Record<string, { reason: string; code: string }> = {
    pandemic_lockdown: { reason: "Loss caused by pandemic or epidemic declaration.", code: "EX_PANDEMIC" },
    epidemic_closure: { reason: "Loss caused by epidemic closure.", code: "EX_PANDEMIC" },
    govt_seizure: { reason: "Loss caused by direct government action.", code: "EX_GOVT_ACTION" },
    nationalisation: { reason: "Loss caused by nationalisation.", code: "EX_GOVT_ACTION" },
    armed_conflict: { reason: "Loss caused by armed conflict or war.", code: "EX_WAR" },
    terrorism_event: { reason: "Loss caused by terrorism.", code: "EX_TERROR" },
    nuclear_event: { reason: "Loss caused by nuclear or radiological event.", code: "EX_NUCLEAR" },
    force_majeure: { reason: "Insurer force majeure declared, so claims are suspended.", code: "EX_FORCE_MAJEURE" },
  };

  const match = excludedTriggers[triggerType.toLowerCase()];
  return match ? { excluded: true, ...match } : { excluded: false };
}

interface AppState {
  worker: Worker | null;
  policy: Policy | null;
  claims: Claim[];
  activeDisruption: DisruptionEvent | null;
  setWorker: (w: Worker) => void;
  setPolicy: (p: Policy) => void;
  addClaim: (c: Claim) => void;
  updateClaim: (id: string, updates: Partial<Claim>) => void;
  setActiveDisruption: (d: DisruptionEvent | null) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const STORAGE_KEY = "zerodown:v1";

  const safeRead = () => {
    try {
      if (typeof window === "undefined") return null;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as Partial<{ worker: Worker | null; policy: Policy | null; claims: Claim[] }>;
    } catch {
      return null;
    }
  };

  // Important: do not read from localStorage during initial render.
  // Next.js may prerender client components on the server; reading localStorage on the client
  // during hydration can cause mismatched HTML. We load persisted state after mount instead.
  const [worker, setWorker] = useState<Worker | null>(null);
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  // Disruption events are ephemeral; clear on refresh.
  const [activeDisruption, setActiveDisruption] = useState<DisruptionEvent | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const addClaim = (c: Claim) => setClaims(prev => [c, ...prev]);
  const updateClaim = (id: string, updates: Partial<Claim>) =>
    setClaims(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));

  useEffect(() => {
    const stored = safeRead();
    // Queue state updates to avoid sync setState-in-effect lint rule.
    setTimeout(() => {
      if (stored) {
        setWorker(stored.worker ?? null);
        setPolicy(stored.policy ?? null);
        setClaims(stored.claims ?? []);
      }
      setHydrated(true);
    }, 50);
  }, []);

  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      if (!hydrated) return;
      const payload = JSON.stringify({
        worker,
        policy,
        claims,
      });
      window.localStorage.setItem(STORAGE_KEY, payload);
    } catch {
      // Ignore persistence failures (private mode, storage quota, etc.).
    }
  }, [hydrated, worker, policy, claims]);

  return (
    <AppContext.Provider value={{
      worker, policy, claims, activeDisruption,
      setWorker, setPolicy, addClaim, updateClaim, setActiveDisruption
    }}>
      {hydrated ? children : null}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
