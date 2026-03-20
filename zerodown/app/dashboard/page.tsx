"use client";
import { useApp } from "@/lib/store";
import Link from "next/link";
import {
  Shield,
  Zap,
  IndianRupee,
  AlertTriangle,
  CloudRain,
  Wind,
  Thermometer,
  ArrowRight,
  Activity,
  TrendingUp,
  BarChart3,
  ExternalLink,
} from "lucide-react";

function getGreeting(name: string) {
  const hour = new Date().getHours();
  const part =
    hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return `Good ${part}, ${name.split(" ")[0]} 👋`;
}

export default function DashboardPage() {
  const { worker, policy, claims, activeDisruption } = useApp();

  const showDemo = !worker && !policy && claims.length === 0;

  const w = worker || {
    name: "Ravi Kumar",
    platform: "Zepto",
    zone: "Koramangala",
    city: "Bengaluru",
    riskTier: "medium" as const,
    trustScore: 84,
    weeklyPremium: 38,
    maxCoverage: 1500,
    avgDailyEarnings: 650,
  };

  const p = policy || {
    id: "ZD-DEMO0001",
    startDate: "20/03/2026",
    endDate: "27/03/2026",
    premium: 38,
    coverage: 1500,
    status: "active" as const,
  };

  const demoClaims = showDemo
    ? [
        {
          id: "CLM-001",
          trigger: "Heavy Rainfall",
          triggerTime: "Mar 18, 2026 · 6:42 PM",
          incomeProtected: 540,
          status: "paid" as const,
          fraudScore: 0.03,
        },
        {
          id: "CLM-002",
          trigger: "Severe AQI",
          triggerTime: "Mar 14, 2026 · 2:15 PM",
          incomeProtected: 320,
          status: "paid" as const,
          fraudScore: 0.07,
        },
      ]
    : claims;

  const totalProtected = demoClaims
    .filter((c) => c.status === "paid")
    .reduce((s, c) => s + c.incomeProtected, 0);

  const riskColor = {
    low: "text-emerald-400",
    medium: "text-amber-400",
    high: "text-red-400",
  };
  const statusColor: Record<string, string> = {
    paid: "text-emerald-400 bg-emerald-500/10",
    approved: "text-blue-400 bg-blue-500/10",
    processing: "text-amber-400 bg-amber-500/10",
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Nav */}
      <nav className="glass-nav px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">ZeroDown</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/trigger"
            className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-500/20 transition-colors flex items-center gap-2"
          >
            <Zap className="w-4 h-4" />
            Simulate Disruption
          </Link>
          <Link
            href="/admin"
            className="border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 px-4 py-2 rounded-xl text-sm transition-colors flex items-center gap-1.5"
          >
            Admin View
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Demo banner */}
      {showDemo && (
        <div className="bg-blue-500/10 border-b border-blue-500/20 px-6 py-2.5 flex items-center gap-3">
          <span className="text-blue-300 text-sm">
            👋 Viewing demo data.{" "}
            <Link href="/onboard" className="underline hover:text-white font-medium">
              Complete onboarding
            </Link>{" "}
            to see your live dashboard.
          </span>
        </div>
      )}

      {/* Active disruption banner */}
      {activeDisruption && (
        <div className="bg-red-500/10 border-b border-red-500/30 px-6 py-3 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 animate-pulse" />
          <span className="text-red-300 text-sm font-medium">
            ⚡ LIVE: {activeDisruption.type} detected in{" "}
            {activeDisruption.zone} — {activeDisruption.value}. Claim
            auto-initiated.
          </span>
          <Link
            href="/claim"
            className="ml-auto text-red-400 text-sm hover:underline flex items-center gap-1 flex-shrink-0"
          >
            View Claim <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {getGreeting(w.name)}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {w.platform} partner · {w.zone}, {w.city}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-2">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-emerald-400 text-sm font-medium">
              Policy Active
            </span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: "This Week's Coverage",
              value: `₹${p.coverage.toLocaleString()}`,
              sub: "Active until " + p.endDate,
              icon: Shield,
              color: "text-emerald-400",
            },
            {
              label: "Weekly Premium",
              value: `₹${p.premium}`,
              sub: "Auto-renews weekly",
              icon: IndianRupee,
              color: "text-blue-400",
            },
            {
              label: "Total Protected",
              value: `₹${totalProtected.toLocaleString()}`,
              sub: "Lifetime payouts",
              icon: TrendingUp,
              color: "text-purple-400",
            },
            {
              label: "Trust Score",
              value: `${w.trustScore}/100`,
              sub: `${w.riskTier} risk tier`,
              icon: Activity,
              color: "text-amber-400",
            },
          ].map((s, i) => (
            <div
              key={i}
              className="bg-gray-800/50 border border-gray-700 rounded-2xl p-4 card-hover"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-400">{s.label}</span>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Policy + Monitor */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Active Policy */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5 card-hover">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white">Active Policy</h2>
              <span className="text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full font-mono">
                {p.id}
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Coverage period</span>
                <span className="text-white">
                  {p.startDate} → {p.endDate}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Max payout</span>
                <span className="text-emerald-400 font-semibold">
                  ₹{p.coverage.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Risk tier</span>
                <span
                  className={`font-medium capitalize ${riskColor[w.riskTier]}`}
                >
                  {w.riskTier}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="text-xs text-gray-500 mb-2">Monitored triggers</div>
              <div className="flex gap-2 flex-wrap">
                {["Rain", "AQI", "Heat", "Curfew", "Demand"].map((t) => (
                  <span
                    key={t}
                    className="text-xs bg-gray-700 text-gray-300 px-2.5 py-1 rounded-full flex items-center gap-1"
                  >
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Live Monitoring */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <h2 className="font-semibold text-white">Live Zone Monitor</h2>
              <span className="text-xs text-gray-500 ml-auto">
                {w.city} · Updated now
              </span>
            </div>
            <div className="space-y-3">
              {[
                {
                  icon: CloudRain,
                  label: "Rainfall",
                  value: "12 mm/hr",
                  status: "safe",
                  statusText: "Normal",
                },
                {
                  icon: Wind,
                  label: "Air Quality (AQI)",
                  value: "142",
                  status: "warn",
                  statusText: "Moderate",
                },
                {
                  icon: Thermometer,
                  label: "Temperature",
                  value: "38°C",
                  status: "safe",
                  statusText: "Normal",
                },
                {
                  icon: AlertTriangle,
                  label: "Zone Alerts",
                  value: "0 active",
                  status: "safe",
                  statusText: "Clear",
                },
                {
                  icon: BarChart3,
                  label: "Order Volume",
                  value: "94% of avg",
                  status: "safe",
                  statusText: "Normal",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2 text-gray-400">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white">{item.value}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        item.status === "safe"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {item.statusText}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Claims History */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Claims History</h2>
            <Link
              href="/claim"
              className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {demoClaims.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No claims yet. Your triggers are being monitored 24/7.
            </div>
          ) : (
            <div className="space-y-3">
              {demoClaims.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 border-b border-gray-700/60 last:border-0"
                >
                  <div>
                    <div className="text-sm font-medium text-white flex items-center gap-2">
                      {c.trigger}
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${statusColor[c.status]}`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {c.triggerTime}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-400 font-semibold">
                      ₹{c.incomeProtected}
                    </div>
                    <div className="text-xs text-gray-500">protected</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Demo CTA */}
        <div className="bg-gradient-to-r from-red-500/5 to-amber-500/5 border border-gray-700 rounded-2xl p-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-semibold text-white mb-1">
              Try the full demo flow
            </h3>
            <p className="text-sm text-gray-400">
              Simulate a disruption and watch ZeroDown auto-file a claim and
              pay you in real time.
            </p>
          </div>
          <Link
            href="/trigger"
            className="bg-red-500 hover:bg-red-400 text-white px-6 py-3 rounded-xl font-medium text-sm transition-all btn-danger-glow flex items-center gap-2 flex-shrink-0"
          >
            <Zap className="w-4 h-4" />
            Simulate Now
          </Link>
        </div>
      </div>
    </div>
  );
}
