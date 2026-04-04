"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  CheckCircle,
  ArrowRight,
  Zap,
  CloudRain,
  Wind,
  Thermometer,
  AlertTriangle,
  Brain,
  Lock,
} from "lucide-react";
import { STANDARD_EXCLUSIONS, useApp } from "@/lib/store";
import { makePolicyId } from "@/lib/utils";
import Link from "next/link";

export default function PolicyPage() {
  const router = useRouter();
  const { worker, setPolicy } = useApp();
  const [purchasing, setPurchasing] = useState(false);
  const [done, setDone] = useState(false);

  if (!worker) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-gray-500" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">
            Onboarding required
          </h2>
          <p className="text-gray-400 mb-6">
            Please complete the onboarding process before purchasing a policy.
          </p>
          <Link
            href="/onboard"
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-xl font-medium transition-all btn-glow inline-flex items-center gap-2"
          >
            Start Onboarding <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const totalWithGst = Math.round(worker.weeklyPremium * 1.18);

  const handlePurchase = async () => {
    setPurchasing(true);
    await new Promise((r) => setTimeout(r, 2000));

    const policyId = makePolicyId(
      `${worker.name}|${worker.zone}|${today.toISOString().slice(0, 10)}|${worker.platform}`
    );

    setPolicy({
      id: policyId,
      startDate: today.toLocaleDateString("en-IN"),
      endDate: nextWeek.toLocaleDateString("en-IN"),
      premium: worker.weeklyPremium,
      coverage: worker.maxCoverage,
      status: "active",
      exclusions: STANDARD_EXCLUSIONS,
      actuarialBreakdown: worker.actuarialBreakdown,
    });
    setDone(true);
    await new Promise((r) => setTimeout(r, 1500));
    router.push("/dashboard");
  };

  const riskColor = {
    low: "text-emerald-400",
    medium: "text-amber-400",
    high: "text-red-400",
  };

  const triggers = [
    { icon: CloudRain, label: "Heavy Rainfall", condition: "> 65 mm/hr" },
    { icon: Wind, label: "Severe AQI", condition: "> 300 AQI" },
    { icon: Thermometer, label: "Extreme Heat", condition: "> 44°C" },
    { icon: AlertTriangle, label: "Zone Lockdown", condition: "Curfew / Sec. 144" },
    { icon: Zap, label: "Demand Collapse", condition: "> 70% order drop" },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="glass-nav px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">ZeroDown</span>
        </Link>
        <div className="flex items-center gap-2 text-sm text-emerald-400">
          <Lock className="w-4 h-4" />
          Secure Checkout
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
            Your Weekly Policy
          </h1>
          <p className="text-gray-400">
            Tailored by AI for your zone and platform, with explicit exclusions and a
            transparent actuarial price build.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 card-hover">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-sm text-gray-400 mb-1">Policyholder</div>
                  <div className="text-xl font-bold text-white">{worker.name}</div>
                  <div className="text-sm text-gray-400 mt-0.5">
                    {worker.platform} · {worker.zone}, {worker.city}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-400 mb-1">Risk Tier</div>
                  <div className={`font-bold capitalize text-lg ${riskColor[worker.riskTier]}`}>
                    {worker.riskTier}
                  </div>
                  <div className="text-sm text-gray-400">Trust: {worker.trustScore}/100</div>
                </div>
              </div>

              <div className="border-t border-gray-700 pt-6 grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-900/60 rounded-2xl p-4">
                  <div className="text-sm text-gray-400 mb-1">Weekly Premium</div>
                  <div className="text-3xl font-bold text-white">₹{worker.weeklyPremium}</div>
                  <div className="text-xs text-gray-500 mt-1">excl. GST</div>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4">
                  <div className="text-sm text-gray-400 mb-1">Max Coverage</div>
                  <div className="text-3xl font-bold text-emerald-400">
                    ₹{worker.maxCoverage.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">per week</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-400">Coverage period: </span>
                  <span className="text-white">
                    {today.toLocaleDateString("en-IN")} - {nextWeek.toLocaleDateString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Avg. daily earnings: </span>
                  <span className="text-white">₹{worker.avgDailyEarnings}</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 card-hover">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-emerald-400" />
                <h3 className="font-semibold text-white">5 Auto-Monitored Triggers</h3>
              </div>
              <div className="space-y-2.5">
                {triggers.map((t, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <t.icon className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-gray-300">{t.label}</span>
                    <span className="text-gray-500 ml-auto">{t.condition}</span>
                  </div>
                ))}
              </div>
            </div>

            {worker.actuarialBreakdown ? (
              <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 card-hover">
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-semibold text-white">Actuarial Breakdown</h3>
                </div>
                <p className="text-sm text-gray-400 mb-4">
                  Premiums now separate expected loss from risk loading, operating expense,
                  reserve build, and solvency margin.
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Claim Probability</div>
                    <div className="text-white font-semibold">
                      {(worker.actuarialBreakdown.claimProbability * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Average Payout</div>
                    <div className="text-white font-semibold">
                      ₹{worker.actuarialBreakdown.averagePayout}
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Expected Loss</div>
                    <div className="text-white font-semibold">
                      ₹{worker.actuarialBreakdown.expectedLoss}
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Risk Loading</div>
                    <div className="text-white font-semibold">
                      ₹{worker.actuarialBreakdown.riskLoading}
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Expense Load</div>
                    <div className="text-white font-semibold">
                      ₹{worker.actuarialBreakdown.expenseLoad}
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Reserve Contribution</div>
                    <div className="text-white font-semibold">
                      ₹{worker.actuarialBreakdown.reserveContribution}
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Safety Margin</div>
                    <div className="text-white font-semibold">
                      ₹{worker.actuarialBreakdown.safetyMargin}
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Gross Premium</div>
                    <div className="text-white font-semibold">
                      ₹{worker.actuarialBreakdown.grossPremium}
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Target Loss Ratio</div>
                    <div className="text-white font-semibold">
                      {(worker.actuarialBreakdown.lossRatioTarget * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-4">
                    <div className="text-gray-400 mb-1">Coverage Utilization</div>
                    <div className="text-white font-semibold">
                      {(worker.actuarialBreakdown.coverageUtilization * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-4">What is NOT covered</h3>
              <p className="text-sm text-gray-400 mb-4">
                Standard insurance exclusions are enforced during claim validation to avoid
                covering systemic, catastrophic, or non-insurable events.
              </p>
              <div className="space-y-2.5">
                {STANDARD_EXCLUSIONS.map((item) => (
                  <div
                    key={item.code}
                    className="rounded-xl border border-gray-700/70 bg-gray-900/40 p-3"
                  >
                    <div className="flex items-center gap-2.5 text-sm text-gray-300 mb-1">
                      <div className="w-4 h-4 rounded-full border border-gray-600 flex items-center justify-center flex-shrink-0">
                        <div className="w-1.5 h-px bg-gray-500" />
                      </div>
                      {item.label}
                    </div>
                    <div className="pl-6 text-xs text-gray-500">{item.description}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-400">Expected loss cost</span>
                  <span className="text-white">₹{worker.actuarialBreakdown?.expectedLoss ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Risk + expense + reserves</span>
                  <span className="text-white">
                    ₹
                    {(
                      (worker.actuarialBreakdown?.riskLoading ?? 0) +
                      (worker.actuarialBreakdown?.expenseLoad ?? 0) +
                      (worker.actuarialBreakdown?.reserveContribution ?? 0)
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Solvency margin</span>
                  <span className="text-white">₹{worker.actuarialBreakdown?.safetyMargin ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Weekly Premium</span>
                  <span className="text-white">₹{worker.weeklyPremium}.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">GST (18%)</span>
                  <span className="text-white">₹{Math.round(worker.weeklyPremium * 0.18)}.00</span>
                </div>
                <div className="border-t border-gray-700 pt-3 flex justify-between font-semibold text-base">
                  <span className="text-white">Total</span>
                  <span className="text-white">₹{totalWithGst}.00</span>
                </div>
              </div>

              <div className="bg-gray-900/60 rounded-xl p-4 mb-4 text-center">
                <div className="text-sm text-gray-400 mb-1">Pay via</div>
                <div className="font-semibold text-white">UPI / Razorpay (Sandbox)</div>
              </div>

              {done ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span className="text-emerald-400 font-medium">
                    Policy activated! Redirecting to your dashboard...
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handlePurchase}
                  disabled={purchasing}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all btn-glow"
                >
                  {purchasing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing payment...
                    </>
                  ) : (
                    <>
                      Activate Coverage - ₹{totalWithGst}
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              )}

              <p className="text-xs text-gray-500 text-center mt-3">
                Sandbox simulation only. No real payment is processed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
