"use client";
import Link from "next/link";
import {
  Shield,
  Zap,
  Brain,
  ChevronRight,
  CloudRain,
  Wind,
  Thermometer,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 overflow-x-hidden">
      {/* Decorative background orbs */}
      <div
        className="orb w-[600px] h-[600px] top-[-200px] left-[-150px] bg-emerald-500 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="orb w-[500px] h-[500px] top-[40%] right-[-200px] bg-blue-600 pointer-events-none"
        aria-hidden="true"
      />

      {/* ── Nav ───────────────────────────────────────────────── */}
      <nav className="glass-nav px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            ZeroDown
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-gray-400 hover:text-white text-sm transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
          >
            Demo Dashboard
          </Link>
          <Link
            href="/onboard"
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all btn-glow flex items-center gap-1.5"
          >
            Get Started <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative px-6 py-28 max-w-6xl mx-auto text-center">
        <div className="animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 text-emerald-400 text-sm mb-8">
            <Zap className="w-3.5 h-3.5" />
            Built for Zepto · Blinkit · Swiggy Instamart partners
          </div>
        </div>

        <h1 className="animate-fade-in animate-delay-1 text-5xl md:text-7xl font-bold text-white mb-6 leading-[1.05] tracking-tight">
          Zero income loss.
          <br />
          <span className="gradient-text">Zero downtime.</span>
          <br />
          Zero paperwork.
        </h1>

        <p className="animate-fade-in animate-delay-2 text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          India&apos;s first AI-powered parametric insurance for Q-Commerce
          delivery partners. When rain stops your deliveries, we pay you
          automatically — in under 2 minutes.
        </p>

        <div className="animate-fade-in animate-delay-3 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/onboard"
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-9 py-4 rounded-2xl font-semibold text-lg transition-all btn-glow flex items-center justify-center gap-2 group"
          >
            Start Free Trial
            <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link
            href="/dashboard"
            className="border border-gray-700 hover:border-emerald-500/40 hover:bg-emerald-500/5 text-white px-9 py-4 rounded-2xl font-semibold text-lg transition-all flex items-center justify-center"
          >
            View Live Demo
          </Link>
        </div>

        {/* Social proof pill */}
        <div className="animate-fade-in animate-delay-4 mt-12 inline-flex items-center gap-2 text-sm text-gray-500">
          <div className="flex -space-x-2">
            {["RK", "PS", "AN"].map((init) => (
              <div
                key={init}
                className="w-7 h-7 rounded-full bg-gray-700 border-2 border-gray-950 flex items-center justify-center text-xs font-medium text-gray-300"
              >
                {init}
              </div>
            ))}
          </div>
          <span>Trusted by 1,200+ delivery partners</span>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────── */}
      <section className="px-6 py-20 bg-gray-900/40 border-y border-gray-800/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">
              How ZeroDown works
            </h2>
            <p className="text-gray-400">
              Five steps. Fully automated. No forms to fill.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {[
              {
                icon: "01",
                label: "Onboard",
                desc: "Sign up in 3 minutes. AI builds your risk profile.",
              },
              {
                icon: "02",
                label: "Buy Policy",
                desc: "Weekly premium from ₹25. Coverage up to ₹2,000.",
              },
              {
                icon: "03",
                label: "Disruption Detected",
                desc: "Weather, AQI, and curfew APIs trigger automatically.",
              },
              {
                icon: "04",
                label: "Claim Auto-Filed",
                desc: "AI validates your location and activity. Zero forms.",
              },
              {
                icon: "05",
                label: "Paid Instantly",
                desc: "UPI credit in under 2 minutes. Every time.",
              },
            ].map((step, i) => (
              <div
                key={i}
                className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5 text-center card-hover group"
              >
                <div className="text-4xl font-bold text-gray-700 group-hover:text-emerald-500/40 transition-colors mb-3">
                  {step.icon}
                </div>
                <div className="font-semibold text-white mb-2">
                  {step.label}
                </div>
                <div className="text-sm text-gray-400 leading-relaxed">
                  {step.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Triggers ──────────────────────────────────────────── */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white mb-3">
            5 Parametric Triggers
          </h2>
          <p className="text-gray-400">
            Any of these events automatically triggers a claim on your behalf.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: CloudRain,
              label: "Heavy Rainfall",
              condition: "Rainfall > 65 mm/hr in your zone",
              color: "text-blue-400",
              bg: "bg-blue-500/10 border-blue-500/20",
            },
            {
              icon: Wind,
              label: "Severe Air Quality",
              condition: "AQI > 300 (Severe) in your zone",
              color: "text-purple-400",
              bg: "bg-purple-500/10 border-purple-500/20",
            },
            {
              icon: Thermometer,
              label: "Extreme Heat",
              condition: "Temp > 44°C with high humidity",
              color: "text-red-400",
              bg: "bg-red-500/10 border-red-500/20",
            },
            {
              icon: AlertTriangle,
              label: "Zone Lockdown",
              condition: "Curfew or Section 144 in zone",
              color: "text-amber-400",
              bg: "bg-amber-500/10 border-amber-500/20",
            },
            {
              icon: Zap,
              label: "Demand Collapse",
              condition: "Platform orders drop > 70% for 45 min",
              color: "text-emerald-400",
              bg: "bg-emerald-500/10 border-emerald-500/20",
            },
          ].map((t, i) => (
            <div
              key={i}
              className={`border rounded-2xl p-5 card-hover ${t.bg}`}
            >
              <t.icon className={`w-6 h-6 ${t.color} mb-3`} />
              <div className="font-semibold text-white mb-1">{t.label}</div>
              <div className="text-sm text-gray-400">{t.condition}</div>
            </div>
          ))}
          {/* 6th cell — AI monitor */}
          <div className="border border-gray-700 rounded-2xl p-5 bg-gray-800/30 flex items-center justify-center card-hover">
            <div className="text-center">
              <Brain className="w-7 h-7 text-gray-500 mx-auto mb-2 animate-pulse" />
              <div className="text-sm text-gray-400 leading-relaxed">
                AI continuously monitors
                <br />
                all triggers in real time
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────── */}
      <section className="px-6 py-20 bg-gray-900/40 border-y border-gray-800/60">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-3">Weekly Pricing</h2>
          <p className="text-gray-400 mb-14">
            Pay week to week. Cancel any time. Aligned with how you earn.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                tier: "Low Risk",
                price: "₹25",
                coverage: "₹1,000",
                desc: "Low-disruption zones with a high trust score",
                highlight: false,
              },
              {
                tier: "Medium Risk",
                price: "₹38",
                coverage: "₹1,500",
                desc: "Moderate weather and traffic history",
                highlight: true,
              },
              {
                tier: "High Risk",
                price: "₹55",
                coverage: "₹2,000",
                desc: "Flood-prone, high AQI, or strike-prone areas",
                highlight: false,
              },
            ].map((p, i) => (
              <div
                key={i}
                className={`rounded-2xl p-6 border card-hover relative ${
                  p.highlight
                    ? "bg-emerald-500/10 border-emerald-500/40 shadow-xl shadow-emerald-500/10"
                    : "bg-gray-800/50 border-gray-700"
                }`}
              >
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-emerald-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                <div
                  className={`text-sm font-semibold mb-2 ${
                    p.highlight ? "text-emerald-400" : "text-gray-400"
                  }`}
                >
                  {p.tier}
                </div>
                <div className="text-4xl font-bold text-white mb-1">
                  {p.price}
                  <span className="text-lg text-gray-400 font-normal">
                    /week
                  </span>
                </div>
                <div className="text-emerald-400 font-medium mb-3">
                  Up to {p.coverage} coverage
                </div>
                <div className="text-sm text-gray-400">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────── */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: "< 2 min", label: "Average payout time" },
            { value: "₹0", label: "Claim filing cost" },
            { value: "99.2%", label: "Fraud detection accuracy" },
            { value: "5", label: "Automated trigger types" },
          ].map((s, i) => (
            <div key={i} className="group">
              <div className="text-4xl font-bold text-emerald-400 mb-2 group-hover:scale-105 transition-transform">
                {s.value}
              </div>
              <div className="text-gray-400 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto bg-emerald-500/8 border border-emerald-500/20 rounded-3xl p-12 relative overflow-hidden">
          <div
            className="orb w-72 h-72 bg-emerald-400 top-[-80px] right-[-80px] opacity-[0.07] pointer-events-none"
            aria-hidden="true"
          />
          <h2 className="text-3xl font-bold text-white mb-4 relative z-10">
            Ready to protect your income?
          </h2>
          <p className="text-gray-400 mb-8 relative z-10">
            Join thousands of Q-Commerce delivery partners who never worry about
            income loss from disruptions again.
          </p>
          <Link
            href="/onboard"
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-9 py-4 rounded-2xl font-semibold text-lg transition-all btn-glow inline-flex items-center gap-2 group relative z-10"
          >
            Get Started — Free
            <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="border-t border-gray-800/60 px-6 py-8 text-center text-gray-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield className="w-4 h-4 text-emerald-500" />
          <span className="text-white font-semibold">ZeroDown</span>
        </div>
        <p>Built for Guidewire DEVTrails 2026 · Unicorn Chase Track</p>
        <p className="mt-1 text-gray-600 text-xs">
          Sandbox demo — no real payments or insurance contracts are issued.
        </p>
      </footer>
    </div>
  );
}
