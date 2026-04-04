"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Brain,
  Loader2,
  MapPin,
  User,
  IndianRupee,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/lib/store";
import type { ActuarialBreakdown } from "@/lib/premium";
import Link from "next/link";

const platforms = ["Zepto", "Blinkit", "Swiggy Instamart", "Dunzo", "BigBasket"];
const cities = ["Bengaluru", "Delhi", "Mumbai", "Hyderabad", "Pune", "Chennai", "Kolkata"];

type PremiumResult = {
  riskTier: "low" | "medium" | "high";
  weeklyPremium: number;
  maxCoverage: number;
  trustScore: number;
  actuarialBreakdown: ActuarialBreakdown;
};

export default function OnboardPage() {
  const router = useRouter();
  const { setWorker } = useApp();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    platform: "",
    city: "",
    zone: "",
    avgDailyEarnings: "",
  });
  const [riskResult, setRiskResult] = useState<PremiumResult | null>(null);

  const updateForm = (k: string, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  // Basic client-side validation
  const step1Valid =
    form.name.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(form.phone) &&
    form.platform;
  const step2Valid =
    form.city && form.zone.trim().length >= 2 && Number(form.avgDailyEarnings) > 0;

  const runRiskProfiling = async () => {
    setError(null);
    setLoading(true);
    setStep(3);
    // Minimum artificial delay for UX (AI "thinking" feel)
    await new Promise((r) => setTimeout(r, 2800));
    try {
      const res = await fetch("/api/calculate-premium", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zone: form.zone,
          platform: form.platform,
          avgDailyEarnings: Number(form.avgDailyEarnings),
        }),
      });
      if (!res.ok) throw new Error("Premium calculation failed. Please try again.");
      const result = (await res.json()) as PremiumResult;
      setRiskResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const confirmAndContinue = () => {
    if (!riskResult) return;
    setWorker({
      name: form.name.trim(),
      phone: form.phone,
      platform: form.platform,
      zone: form.zone.trim(),
      city: form.city,
      avgDailyEarnings: Number(form.avgDailyEarnings),
      riskTier: riskResult.riskTier,
      weeklyPremium: riskResult.weeklyPremium,
      maxCoverage: riskResult.maxCoverage,
      trustScore: riskResult.trustScore,
      actuarialBreakdown: riskResult.actuarialBreakdown,
    });
    router.push("/policy");
  };

  const riskColor = {
    low: "text-emerald-400",
    medium: "text-amber-400",
    high: "text-red-400",
  };
  const riskBg = {
    low: "bg-emerald-500/10 border-emerald-500/30",
    medium: "bg-amber-500/10 border-amber-500/30",
    high: "bg-red-500/10 border-red-500/30",
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Nav */}
      <nav className="glass-nav px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">ZeroDown</span>
        </Link>
        <div className="text-sm text-gray-400">
          Step {Math.min(step, 3)} of 3
        </div>
      </nav>

      {/* Progress bar */}
      <div className="h-1 bg-gray-800">
        <div
          className="h-1 bg-emerald-500 transition-all duration-700 ease-out"
          style={{ width: `${(Math.min(step, 3) / 3) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">

          {/* Error banner */}
          {error && (
            <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* ── Step 1 — Personal Info ─────────────────────────── */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 text-sm mb-2">
                  <User className="w-4 h-4" />
                  Personal Details
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Welcome to ZeroDown
                </h1>
                <p className="text-gray-400 mt-2">
                  Set up your income protection in under 3 minutes.
                </p>
              </div>

              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label htmlFor="name" className="text-sm text-gray-400 block mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="name"
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    placeholder="e.g. Ravi Kumar"
                    autoComplete="name"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="text-sm text-gray-400 block mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                    placeholder="e.g. 9876543210"
                    type="tel"
                    maxLength={10}
                    autoComplete="tel"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  {form.phone && !/^[6-9]\d{9}$/.test(form.phone) && (
                    <p className="text-xs text-red-400 mt-1">
                      Please enter a valid 10-digit Indian mobile number.
                    </p>
                  )}
                </div>

                {/* Platform */}
                <div>
                  <label className="text-sm text-gray-400 block mb-1.5">
                    Delivery Platform
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {platforms.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateForm("platform", p)}
                        aria-pressed={form.platform === p}
                        className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                          form.platform === p
                            ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                            : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={!step1Valid}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all btn-glow"
              >
                Continue <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* ── Step 2 — Location + Earnings ──────────────────── */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1 text-gray-400 hover:text-white text-sm mb-4 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <div className="flex items-center gap-2 text-emerald-400 text-sm mb-2">
                  <MapPin className="w-4 h-4" />
                  Location &amp; Earnings
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Your delivery zone
                </h1>
                <p className="text-gray-400 mt-2">
                  This helps us calculate a personalised risk score and premium for you.
                </p>
              </div>

              <div className="space-y-4">
                {/* City */}
                <div>
                  <label className="text-sm text-gray-400 block mb-1.5">City</label>
                  <div className="grid grid-cols-3 gap-2">
                    {cities.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateForm("city", c)}
                        aria-pressed={form.city === c}
                        className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                          form.city === c
                            ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                            : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zone */}
                <div>
                  <label htmlFor="zone" className="text-sm text-gray-400 block mb-1.5">
                    Primary Delivery Zone / Area
                  </label>
                  <input
                    id="zone"
                    value={form.zone}
                    onChange={(e) => updateForm("zone", e.target.value)}
                    placeholder="e.g. Koramangala, Indiranagar, Bandra..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                {/* Earnings */}
                <div>
                  <label
                    htmlFor="earnings"
                    className="text-sm text-gray-400 block mb-1.5 flex items-center gap-1"
                  >
                    <IndianRupee className="w-3.5 h-3.5" />
                    Average Daily Earnings (₹)
                  </label>
                  <input
                    id="earnings"
                    value={form.avgDailyEarnings}
                    onChange={(e) => updateForm("avgDailyEarnings", e.target.value)}
                    type="number"
                    min={0}
                    placeholder="e.g. 650"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={runRiskProfiling}
                disabled={!step2Valid}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all btn-glow"
              >
                <Brain className="w-5 h-5" />
                Run AI Risk Profile
              </button>
            </div>
          )}

          {/* ── Step 3 — AI Risk Profiling ────────────────────── */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              {loading ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                    <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20 animate-spin-slow" />
                    <Brain className="w-9 h-9 text-emerald-400 animate-pulse" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-3">
                    Building your risk profile…
                  </h2>
                  <p className="text-gray-400 mb-8">
                    Our AI is analysing your zone, platform, and historical disruption data.
                  </p>
                  <div className="space-y-3 text-left max-w-sm mx-auto">
                    {[
                      "Analysing zone disruption history",
                      "Checking weather patterns for your city",
                      "Computing Worker Trust Score",
                      "Calculating personalised premium",
                    ].map((s, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-gray-400">
                        <Loader2 className="w-4 h-4 text-emerald-400 animate-spin flex-shrink-0" />
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              ) : riskResult ? (
                <div className="animate-fade-in-up">
                  <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                      Risk profile ready,{" "}
                      <span className="text-emerald-400">
                        {form.name.split(" ")[0]}
                      </span>
                      !
                    </h2>
                    <p className="text-gray-400 mt-2">Here&apos;s what our AI found:</p>
                  </div>

                  {/* Risk card */}
                  <div className={`border rounded-2xl p-6 mb-4 ${riskBg[riskResult.riskTier]}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="text-sm text-gray-400 mb-1">Risk Tier</div>
                        <div className={`text-2xl font-bold capitalize ${riskColor[riskResult.riskTier]}`}>
                          {riskResult.riskTier} Risk
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-400 mb-1">Trust Score</div>
                        <div className="text-2xl font-bold text-white">
                          {riskResult.trustScore}
                          <span className="text-base text-gray-400">/100</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                      <div>
                        <div className="text-sm text-gray-400 mb-1">Weekly Premium</div>
                        <div className="text-2xl font-bold text-white">
                          ₹{riskResult.weeklyPremium}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400 mb-1">Max Coverage</div>
                        <div className="text-2xl font-bold text-emerald-400">
                          ₹{riskResult.maxCoverage.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 mb-6 text-sm space-y-1">
                    <div className="text-gray-400">
                      Zone:{" "}
                      <span className="text-white">
                        {form.zone}, {form.city}
                      </span>
                    </div>
                    <div className="text-gray-400">
                      Platform: <span className="text-white">{form.platform}</span>
                    </div>
                    <div className="text-gray-400">
                      Expected weekly loss:{" "}
                      <span className="text-white">₹{riskResult.actuarialBreakdown.expectedLoss}</span>
                    </div>
                    <div className="text-gray-400">
                      Avg. payout on valid claim:{" "}
                      <span className="text-white">₹{riskResult.actuarialBreakdown.averagePayout}</span>
                    </div>
                    <div className="text-gray-400">
                      Claim probability:{" "}
                      <span className="text-white">
                        {(riskResult.actuarialBreakdown.claimProbability * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-gray-400">
                      Target loss ratio:{" "}
                      <span className="text-white">
                        {(riskResult.actuarialBreakdown.lossRatioTarget * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="bg-gray-900/60 border border-gray-700 rounded-xl p-4 mb-6">
                    <div className="text-sm font-medium text-white mb-3">
                      Pricing components
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-gray-800/70 p-3">
                        <div className="text-gray-400 mb-1">Risk loading</div>
                        <div className="text-white font-semibold">
                          ₹{riskResult.actuarialBreakdown.riskLoading}
                        </div>
                      </div>
                      <div className="rounded-xl bg-gray-800/70 p-3">
                        <div className="text-gray-400 mb-1">Expense load</div>
                        <div className="text-white font-semibold">
                          ₹{riskResult.actuarialBreakdown.expenseLoad}
                        </div>
                      </div>
                      <div className="rounded-xl bg-gray-800/70 p-3">
                        <div className="text-gray-400 mb-1">Reserve contribution</div>
                        <div className="text-white font-semibold">
                          ₹{riskResult.actuarialBreakdown.reserveContribution}
                        </div>
                      </div>
                      <div className="rounded-xl bg-gray-800/70 p-3">
                        <div className="text-gray-400 mb-1">Safety margin</div>
                        <div className="text-white font-semibold">
                          ₹{riskResult.actuarialBreakdown.safetyMargin}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={confirmAndContinue}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all btn-glow"
                  >
                    Activate Weekly Coverage
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
