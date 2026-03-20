"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

import type { RiskTier } from "@/lib/premium";
export type { RiskTier } from "@/lib/premium";
export { calculatePremium } from "@/lib/premium";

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
}

export interface Policy {
  id: string;
  startDate: string;
  endDate: string;
  premium: number;
  coverage: number;
  status: "active" | "expired";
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
