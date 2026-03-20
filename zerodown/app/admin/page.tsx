"use client";
import Link from "next/link";
import {
  Shield,
  TrendingUp,
  Users,
  AlertTriangle,
  BarChart3,
  Brain,
  Activity,
  ArrowLeft,
} from "lucide-react";

const mockClaims = [
  {
    id: "CLM-A1B2C3",
    worker: "Ravi Kumar",
    trigger: "Heavy Rainfall",
    zone: "Koramangala, BLR",
    amount: 540,
    status: "paid",
    fraudScore: 0.03,
    time: "Mar 18 · 6:42 PM",
  },
  {
    id: "CLM-D4E5F6",
    worker: "Priya Sharma",
    trigger: "Severe AQI",
    zone: "Andheri, MUM",
    amount: 320,
    status: "paid",
    fraudScore: 0.07,
    time: "Mar 17 · 2:15 PM",
  },
  {
    id: "CLM-G7H8I9",
    worker: "Arun Nair",
    trigger: "Zone Lockdown",
    zone: "Bandra W, MUM",
    amount: 680,
    status: "paid",
    fraudScore: 0.12,
    time: "Mar 16 · 10:30 AM",
  },
  {
    id: "CLM-J1K2L3",
    worker: "Deepak Singh",
    trigger: "Demand Collapse",
    zone: "Whitefield, BLR",
    amount: 290,
    status: "paid",
    fraudScore: 0.08,
    time: "Mar 15 · 5:50 PM",
  },
  {
    id: "CLM-M4N5O6",
    worker: "Sunita Rao",
    trigger: "Heavy Rainfall",
    zone: "Indiranagar, BLR",
    amount: 510,
    status: "flagged",
    fraudScore: 0.81,
    time: "Mar 14 · 8:20 PM",
  },
];

const weeklyStats = [
  { week: "W1", claims: 12, payout: 4800, premium: 6200 },
  { week: "W2", claims: 18, payout: 7200, premium: 8100 },
  { week: "W3", claims: 9, payout: 3600, premium: 7400 },
  { week: "W4", claims: 24, payout: 9600, premium: 9200 },
];

export default function AdminPage() {
  const maxPayout = Math.max(...weeklyStats.map((w) => w.payout));

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Nav */}
      <nav className="glass-nav px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            ZeroDown
          </span>
          <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-md ml-1 font-medium">
            Admin
          </span>
        </Link>
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Worker View
        </Link>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Insurer Dashboard
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time overview of claims, fraud detection, and payout analytics.
          </p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: "Active Policies",
              value: "1,247",
              change: "+12%",
              positive: true,
              icon: Users,
              color: "text-blue-400",
            },
            {
              label: "Claims This Week",
              value: "63",
              change: "+8%",
              positive: null,
              icon: Activity,
              color: "text-amber-400",
            },
            {
              label: "Total Payouts (MTD)",
              value: "₹2.4L",
              change: "-3%",
              positive: false,
              icon: TrendingUp,
              color: "text-emerald-400",
            },
            {
              label: "Fraud Flagged",
              value: "4",
              change: "0.6% rate",
              positive: null,
              icon: AlertTriangle,
              color: "text-red-400",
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
              <div className="text-xs text-gray-500 mt-1">
                {s.change}{" "}
                {s.positive !== null && (
                  <span className={s.positive ? "text-emerald-400" : "text-red-400"}>
                    vs last week
                  </span>
                )}
                {s.positive === null && "vs last week"}
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Payout vs Premium Bar Chart */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5 card-hover">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-white">Weekly Payout vs Premium</h2>
              <BarChart3 className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex items-end gap-4 h-36">
              {weeklyStats.map((w, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col items-center gap-0.5">
                    <div
                      className="w-full bg-blue-500/30 rounded-t"
                      style={{ height: `${(w.premium / maxPayout) * 120}px` }}
                    />
                    <div
                      className="w-full bg-emerald-500/60 rounded-t"
                      style={{ height: `${(w.payout / maxPayout) * 120}px` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">{w.week}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-5 mt-4 text-xs text-gray-400">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-2 bg-blue-500/30 rounded" />
                Premium collected
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-2 bg-emerald-500/60 rounded" />
                Claims paid
              </div>
            </div>
          </div>

          {/* AI Predictive Analytics */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5 card-hover">
            <div className="flex items-center gap-2 mb-5">
              <Brain className="w-5 h-5 text-purple-400" />
              <h2 className="font-semibold text-white">AI Predictive Analytics</h2>
            </div>
            <div className="space-y-5">
              {/* Loss Ratio */}
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-400">Current Loss Ratio</span>
                  <span className="text-amber-400 font-semibold">72%</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-2 bg-amber-500 rounded-full transition-all duration-1000"
                    style={{ width: "72%" }}
                  />
                </div>
              </div>

              {/* Prediction */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">Predicted claims next week</span>
                  <span className="text-blue-400 font-semibold">High (Mon/Tue)</span>
                </div>
                <div className="text-xs text-gray-500">
                  Monsoon forecast: 78 mm rainfall expected in Bengaluru
                </div>
              </div>

              {/* Fraud accuracy */}
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-400">Fraud detection accuracy</span>
                  <span className="text-emerald-400 font-semibold">99.2%</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-2 bg-emerald-500 rounded-full"
                    style={{ width: "99.2%" }}
                  />
                </div>
              </div>

              {/* AI recommendation */}
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 text-xs text-purple-300 leading-relaxed">
                📈 AI recommends an 8% premium increase for high-risk zones next
                week due to forecasted monsoon rainfall.
              </div>
            </div>
          </div>
        </div>

        {/* Claims Table */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-white">Recent Claims</h2>
            <span className="text-sm text-gray-400">Showing 5 of 63</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-left border-b border-gray-700">
                  <th className="pb-3 font-medium">Claim ID</th>
                  <th className="pb-3 font-medium">Worker</th>
                  <th className="pb-3 font-medium">Trigger</th>
                  <th className="pb-3 font-medium">Zone</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Fraud Score</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {mockClaims.map((c, i) => (
                  <tr
                    key={i}
                    className="text-gray-300 hover:bg-gray-700/20 transition-colors"
                  >
                    <td className="py-3 font-mono text-xs text-gray-400 pr-4">
                      {c.id}
                    </td>
                    <td className="py-3 text-white font-medium">{c.worker}</td>
                    <td className="py-3">{c.trigger}</td>
                    <td className="py-3 text-gray-400 text-xs">{c.zone}</td>
                    <td className="py-3 text-emerald-400 font-semibold">
                      ₹{c.amount}
                    </td>
                    <td className="py-3">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          c.fraudScore > 0.75
                            ? "text-red-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {c.fraudScore.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          c.status === "paid"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {c.status === "flagged" ? "⚠ flagged" : "✓ paid"}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 text-xs">{c.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Zone Risk Map */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5">
          <h2 className="font-semibold text-white mb-4">Zone Risk Map</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[
              {
                zone: "Koramangala",
                city: "BLR",
                risk: "High",
                color: "border-red-500/30 bg-red-500/5 text-red-400",
              },
              {
                zone: "Indiranagar",
                city: "BLR",
                risk: "High",
                color: "border-red-500/30 bg-red-500/5 text-red-400",
              },
              {
                zone: "Whitefield",
                city: "BLR",
                risk: "Medium",
                color: "border-amber-500/30 bg-amber-500/5 text-amber-400",
              },
              {
                zone: "Electronic City",
                city: "BLR",
                risk: "Low",
                color:
                  "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
              },
              {
                zone: "Bandra W",
                city: "MUM",
                risk: "High",
                color: "border-red-500/30 bg-red-500/5 text-red-400",
              },
              {
                zone: "Andheri",
                city: "MUM",
                risk: "Medium",
                color: "border-amber-500/30 bg-amber-500/5 text-amber-400",
              },
              {
                zone: "Thane",
                city: "MUM",
                risk: "Medium",
                color: "border-amber-500/30 bg-amber-500/5 text-amber-400",
              },
              {
                zone: "Connaught Pl",
                city: "DEL",
                risk: "High",
                color: "border-red-500/30 bg-red-500/5 text-red-400",
              },
            ].map((z, i) => (
              <div
                key={i}
                className={`border rounded-xl p-4 card-hover ${z.color}`}
              >
                <div className="font-medium text-sm text-white">{z.zone}</div>
                <div className="text-xs text-gray-500 mb-1.5">{z.city}</div>
                <div className="text-xs font-semibold">{z.risk} Risk</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
