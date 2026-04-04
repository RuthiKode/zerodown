"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Shield,
  CheckCircle,
  Loader2,
  Brain,
  ArrowRight,
  Clock,
  Home,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";

const steps = [
  {
    id: 1,
    label: "Disruption trigger confirmed",
    desc: "External API data validated",
    duration: 1200,
  },
  {
    id: 2,
    label: "GPS location verified",
    desc: "Worker was in the affected zone",
    duration: 1000,
  },
  {
    id: 3,
    label: "Activity cross-checked",
    desc: "Delivery count dropped during event window",
    duration: 1100,
  },
  {
    id: 4,
    label: "Fraud detection passed",
    desc: "AI fraud score below threshold",
    duration: 900,
  },
  {
    id: 5,
    label: "Claim approved",
    desc: "All checks passed, initiating payout",
    duration: 800,
  },
  {
    id: 6,
    label: "UPI transfer initiated",
    desc: "Amount credited to your registered UPI",
    duration: 1500,
  },
];

const excludedSteps = [
  {
    id: 1,
    label: "Disruption trigger confirmed",
    desc: "External API data validated",
    duration: 1200,
  },
  {
    id: 2,
    label: "GPS location verified",
    desc: "Worker was in the affected zone",
    duration: 1000,
  },
  {
    id: 3,
    label: "Policy exclusion checked",
    desc: "Standard exclusion rules matched this event",
    duration: 900,
  },
  {
    id: 4,
    label: "Claim blocked",
    desc: "No payout issued under current policy terms",
    duration: 700,
  },
];

function hashStringToUnit(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 0xffffffff;
}

function fraudScoreFromSeed(seed: string) {
  const unit = hashStringToUnit(seed);
  return Number((0.02 + unit * 0.12).toFixed(2));
}

function ClaimContent() {
  const params = useSearchParams();
  const trigger = params.get("trigger") || "Heavy Rainfall";
  const amount = Number(params.get("amount") || 540);
  const claimId = params.get("id") || "CLM-DEMO01";
  const excluded = params.get("excluded") === "1";
  const exclusionReason = params.get("reason") || "Standard exclusion applied to this event.";

  const flowSteps = excluded ? excludedSteps : steps;
  const [currentStep, setCurrentStep] = useState(0);
  const [fraudScore, setFraudScore] = useState<number>(0.05);
  const [done, setDone] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/claim-details", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claimId, trigger }),
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to fetch claim details");
        return (await r.json()) as { fraudScore: number };
      })
      .then((data) => {
        if (!cancelled) setFraudScore(data.fraudScore);
      })
      .catch(() => {
        if (!cancelled) {
          setFraudScore(fraudScoreFromSeed(`${claimId}|${trigger}`));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [claimId, trigger]);

  useEffect(() => {
    let total = 0;
    const timers = flowSteps.map((step, i) => {
      const timer = setTimeout(() => setCurrentStep(i + 1), total);
      total += step.duration;
      return timer;
    });

    const doneTimer = setTimeout(() => setDone(true), total + 300);
    const interval = setInterval(() => setElapsed((e) => e + 100), 100);
    const clearTimer = setTimeout(() => clearInterval(interval), total + 300);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(doneTimer);
      clearTimeout(clearTimer);
      clearInterval(interval);
    };
  }, [flowSteps]);

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="glass-nav px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">ZeroDown</span>
        </Link>
        <span className="text-sm text-gray-400 font-mono">{claimId}</span>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {!done ? (
          <div className="animate-fade-in">
            <div className="text-center mb-10">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 relative ${
                  excluded ? "bg-rose-500/10" : "bg-amber-500/10"
                }`}
              >
                <div
                  className={`absolute inset-0 rounded-full border-2 ${
                    excluded ? "border-rose-500/20" : "border-amber-500/20"
                  } animate-spin-slow`}
                />
                {excluded ? (
                  <ShieldAlert className="w-9 h-9 text-rose-400 animate-pulse" />
                ) : (
                  <Brain className="w-9 h-9 text-amber-400 animate-pulse" />
                )}
              </div>
              <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
                {excluded ? "Reviewing excluded claim" : "Processing your claim"}
              </h1>
              <p className="text-gray-400">
                {trigger} detected {excluded ? "- checking policy exclusions" : "- auto-claim initiated"}
              </p>
              <div className="flex items-center justify-center gap-2 mt-3 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                {(elapsed / 1000).toFixed(1)}s elapsed
              </div>
            </div>

            <div className="space-y-3">
              {flowSteps.map((step, i) => {
                const state =
                  i + 1 < currentStep ? "done" : i + 1 === currentStep ? "active" : "pending";
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-500 ${
                      state === "done"
                        ? excluded
                          ? "bg-rose-500/5 border-rose-500/20"
                          : "bg-emerald-500/5 border-emerald-500/20"
                        : state === "active"
                          ? excluded
                            ? "bg-rose-500/10 border-rose-500/30"
                            : "bg-amber-500/10 border-amber-500/30"
                          : "bg-gray-800/30 border-gray-700/50 opacity-40"
                    }`}
                  >
                    <div className="flex-shrink-0">
                      {state === "done" ? (
                        <CheckCircle className={`w-5 h-5 ${excluded ? "text-rose-400" : "text-emerald-400"}`} />
                      ) : state === "active" ? (
                        <Loader2 className={`w-5 h-5 animate-spin ${excluded ? "text-rose-400" : "text-amber-400"}`} />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
                      )}
                    </div>
                    <div>
                      <div className={`text-sm font-medium ${state === "pending" ? "text-gray-500" : "text-white"}`}>
                        {step.label}
                      </div>
                      {state !== "pending" ? (
                        <div className="text-xs text-gray-400 mt-0.5">{step.desc}</div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 bg-gray-800/50 border border-gray-700 rounded-2xl p-4 flex items-center gap-3 animate-fade-in">
              {excluded ? (
                <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0" />
              ) : (
                <Brain className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              )}
              <div>
                <div className="text-sm text-white font-medium">
                  AI Fraud Score: <span className="text-emerald-400">{fraudScore}</span>
                </div>
                <div className="text-xs text-gray-400">
                  {excluded ? exclusionReason : "Well below 0.75 threshold - claim approved"}
                </div>
              </div>
            </div>
          </div>
        ) : excluded ? (
          <div className="text-center animate-fade-in-up">
            <div className="w-24 h-24 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
              <div className="absolute inset-0 rounded-full border-2 border-rose-500/20" />
              <ShieldAlert className="w-12 h-12 text-rose-400" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
              Claim Excluded
            </h1>
            <p className="text-gray-400 mb-2">{exclusionReason}</p>
            <div className="inline-flex items-center gap-2 text-rose-300 text-sm bg-rose-500/10 border border-rose-500/20 rounded-full px-4 py-1.5 mb-10">
              <ShieldAlert className="w-3.5 h-3.5" />
              Event recorded, payout blocked under policy terms
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 text-left mb-6">
              <div className="text-center mb-4 pb-4 border-b border-gray-700">
                <div className="text-sm text-gray-400 mb-1">Claim Review Receipt</div>
                <div className="text-lg font-bold text-white font-mono">{claimId}</div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Trigger event</span>
                  <span className="text-white">{trigger}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Review time</span>
                  <span className="text-white">{new Date().toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Fraud score</span>
                  <span className="text-emerald-400">{fraudScore} (safe)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Decision</span>
                  <span className="text-rose-300">Excluded</span>
                </div>
                <div className="flex justify-between font-semibold border-t border-gray-700 pt-3">
                  <span className="text-gray-400">Amount credited</span>
                  <span className="text-rose-300 text-lg">₹0</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Link
                href="/dashboard"
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-xl font-medium transition-all btn-glow flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Back to Dashboard
              </Link>
              <Link
                href="/trigger"
                className="flex-1 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                Try Another Disruption
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center animate-fade-in-up">
            <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
              <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20" />
              <CheckCircle className="w-12 h-12 text-emerald-400" />
            </div>
            <h1 className="text-5xl font-bold text-white mb-2 tracking-tight">
              ₹{amount} <span className="text-emerald-400">Paid!</span>
            </h1>
            <p className="text-gray-400 mb-2">
              Credited to your registered UPI in {(elapsed / 1000).toFixed(1)} seconds
            </p>
            <div className="inline-flex items-center gap-2 text-emerald-400 text-sm bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-10">
              <CheckCircle className="w-3.5 h-3.5" />
              Zero paperwork. Zero calls. Zero wait.
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 text-left mb-6">
              <div className="text-center mb-4 pb-4 border-b border-gray-700">
                <div className="text-sm text-gray-400 mb-1">Claim Receipt</div>
                <div className="text-lg font-bold text-white font-mono">{claimId}</div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Trigger event</span>
                  <span className="text-white">{trigger}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Claim time</span>
                  <span className="text-white">{new Date().toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Processing time</span>
                  <span className="text-emerald-400">{(elapsed / 1000).toFixed(1)} seconds</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Fraud score</span>
                  <span className="text-emerald-400">{fraudScore} (safe)</span>
                </div>
                <div className="flex justify-between font-semibold border-t border-gray-700 pt-3">
                  <span className="text-gray-400">Amount credited</span>
                  <span className="text-emerald-400 text-lg">₹{amount}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Link
                href="/dashboard"
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-xl font-medium transition-all btn-glow flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Back to Dashboard
              </Link>
              <Link
                href="/trigger"
                className="flex-1 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                Try Another Disruption
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ClaimPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Loading claim...</p>
          </div>
        </div>
      }
    >
      <ClaimContent />
    </Suspense>
  );
}
