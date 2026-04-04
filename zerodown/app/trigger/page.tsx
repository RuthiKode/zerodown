"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  CloudRain,
  Wind,
  Thermometer,
  AlertTriangle,
  Zap,
  Play,
  ArrowLeft,
  ShieldAlert,
} from "lucide-react";
import { checkClaimExclusions, useApp } from "@/lib/store";
import Link from "next/link";

type Disruption = {
  type: string;
  icon: typeof CloudRain;
  color: string;
  bg: string;
  activeBg: string;
  value: string;
  severity: "moderate" | "high" | "severe";
  description: string;
  incomeProtected: number;
  zone: string;
  triggerCode?: string;
};

const disruptions: Disruption[] = [
  {
    type: "Heavy Rainfall",
    icon: CloudRain,
    color: "text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/30",
    activeBg: "bg-blue-500/20 border-blue-500",
    value: "82 mm/hr",
    severity: "severe",
    description:
      "Extreme rainfall detected in your delivery zone. Deliveries halted across the area.",
    incomeProtected: 540,
    zone: "Koramangala",
  },
  {
    type: "Severe Air Quality",
    icon: Wind,
    color: "text-purple-400",
    bg: "bg-purple-500/10 border-purple-500/30",
    activeBg: "bg-purple-500/20 border-purple-500",
    value: "AQI 387",
    severity: "high",
    description:
      "Severe pollution alert. Platform is de-prioritising outdoor deliveries.",
    incomeProtected: 320,
    zone: "Andheri, Mumbai",
  },
  {
    type: "Extreme Heat",
    icon: Thermometer,
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/30",
    activeBg: "bg-red-500/20 border-red-500",
    value: "46C / 74% humidity",
    severity: "high",
    description:
      "Extreme heat with high humidity. Workers are advised to halt outdoor activity.",
    incomeProtected: 410,
    zone: "Connaught Place, Delhi",
  },
  {
    type: "Zone Lockdown",
    icon: AlertTriangle,
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/30",
    activeBg: "bg-amber-500/20 border-amber-500",
    value: "Section 144",
    severity: "severe",
    description:
      "Curfew imposed in the delivery zone. No movement permitted for 6 hours.",
    incomeProtected: 680,
    zone: "Bandra West, Mumbai",
  },
  {
    type: "Demand Collapse",
    icon: Zap,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/30",
    activeBg: "bg-emerald-500/20 border-emerald-500",
    value: "78% order drop",
    severity: "high",
    description:
      "Platform order volume has dropped severely. All nearby partners are affected.",
    incomeProtected: 290,
    zone: "Whitefield, Bengaluru",
  },
  {
    type: "War-Time Emergency",
    icon: ShieldAlert,
    color: "text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/30",
    activeBg: "bg-rose-500/20 border-rose-500",
    value: "Armed conflict alert",
    severity: "severe",
    description:
      "Security agencies have declared an armed conflict emergency in the zone. Operations are suspended immediately.",
    incomeProtected: 0,
    zone: "Border Security Zone",
    triggerCode: "armed_conflict",
  },
];

function hashStringToU32(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function makeClaimId(seed: string) {
  const suffix = hashStringToU32(seed)
    .toString(36)
    .toUpperCase()
    .padStart(7, "0")
    .slice(0, 7);
  return `CLM-${suffix}`;
}

function fraudScoreFromSeed(seed: string) {
  const unit = hashStringToU32(seed) / 0xffffffff;
  return Number((0.02 + unit * 0.12).toFixed(2));
}

export default function TriggerPage() {
  const router = useRouter();
  const { worker, addClaim, setActiveDisruption } = useApp();
  const [selected, setSelected] = useState<number | null>(null);
  const [firing, setFiring] = useState(false);

  const selectedDisruption = selected !== null ? disruptions[selected] : null;
  const exclusion = selectedDisruption
    ? checkClaimExclusions(selectedDisruption.triggerCode ?? selectedDisruption.type)
    : { excluded: false as const };

  const handleFire = async () => {
    if (!selectedDisruption) return;
    setFiring(true);

    try {
      const res = await fetch("/api/simulate-disruption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          disruption: {
            type: selectedDisruption.type,
            severity: selectedDisruption.severity,
            value: selectedDisruption.value,
            zone: selectedDisruption.zone,
            incomeProtected: selectedDisruption.incomeProtected,
            excluded: exclusion.excluded,
            exclusionReason: exclusion.reason,
          },
          workerZone: worker?.zone,
        }),
      });

      if (!res.ok) throw new Error("API simulation failed");
      const data = (await res.json()) as {
        activeDisruption: {
          type: string;
          severity: "moderate" | "high" | "severe";
          zone: string;
          detectedAt: string;
          value: string;
          icon: string;
        };
        claim: {
          id: string;
          trigger: string;
          triggerTime: string;
          incomeProtected: number;
          status: "processing" | "approved";
          fraudScore: number;
        };
      };

      setActiveDisruption(data.activeDisruption);
      addClaim(data.claim);
      await new Promise((r) => setTimeout(r, 1500));
      router.push(
        `/claim?id=${data.claim.id}&trigger=${encodeURIComponent(selectedDisruption.type)}&amount=${selectedDisruption.incomeProtected}&excluded=${exclusion.excluded ? "1" : "0"}&reason=${encodeURIComponent(exclusion.reason ?? "")}`
      );
      return;
    } catch {
      const zone = worker?.zone || selectedDisruption.zone;
      const seed = `${selectedDisruption.type}|${zone}|${selectedDisruption.value}|${selectedDisruption.incomeProtected}`;
      const claimId = makeClaimId(seed);
      const fraudScore = fraudScoreFromSeed(seed);

      setActiveDisruption({
        type: selectedDisruption.type,
        severity: selectedDisruption.severity,
        zone,
        detectedAt: new Date().toLocaleTimeString("en-IN"),
        value: selectedDisruption.value,
        icon: selectedDisruption.type,
      });

      addClaim({
        id: claimId,
        trigger: selectedDisruption.type,
        triggerTime: new Date().toLocaleString("en-IN"),
        incomeProtected: selectedDisruption.incomeProtected,
        status: exclusion.excluded ? "approved" : "processing",
        fraudScore,
      });
      await new Promise((r) => setTimeout(r, 1500));
      router.push(
        `/claim?id=${claimId}&trigger=${encodeURIComponent(selectedDisruption.type)}&amount=${selectedDisruption.incomeProtected}&excluded=${exclusion.excluded ? "1" : "0"}&reason=${encodeURIComponent(exclusion.reason ?? "")}`
      );
    } finally {
      setFiring(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="glass-nav px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">ZeroDown</span>
        </Link>
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-4 py-1.5 text-red-400 text-sm mb-4">
            <Zap className="w-3.5 h-3.5" />
            Disruption Simulator
          </div>
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
            Simulate a Disruption
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto leading-relaxed">
            Select any external event below. Covered events trigger the instant-payout
            flow. Excluded events, like war-time emergencies, are detected and blocked
            under policy terms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {disruptions.map((d, i) => {
            const eventExclusion = checkClaimExclusions(d.triggerCode ?? d.type);
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                aria-pressed={selected === i}
                className={`text-left p-5 rounded-2xl border transition-all duration-200 ${
                  selected === i ? d.activeBg : d.bg
                } hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500`}
              >
                <d.icon className={`w-6 h-6 ${d.color} mb-3`} />
                <div className="font-semibold text-white mb-1">{d.type}</div>
                <div className="text-sm text-gray-400 mb-3 leading-relaxed">
                  {d.description}
                </div>
                {eventExclusion.excluded ? (
                  <div className="inline-flex rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300 mb-3">
                    Excluded event
                  </div>
                ) : null}
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="text-xs text-gray-500">{d.value}</span>
                  <span className={`text-xs font-semibold ${d.color}`}>
                    {d.incomeProtected > 0 ? `₹${d.incomeProtected} protected` : "No payout"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {selectedDisruption ? (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-8 animate-fade-in">
            <h3 className="font-semibold text-white mb-4">
              What happens when you fire this trigger:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              {[
                {
                  step: "01",
                  label: "Trigger detected",
                  desc: `${selectedDisruption.value} confirmed via external API`,
                },
                {
                  step: "02",
                  label: "GPS validated",
                  desc: "Your location is cross-checked with the event zone",
                },
                {
                  step: "03",
                  label: exclusion.excluded ? "Exclusion checked" : "Fraud scored",
                  desc: exclusion.excluded
                    ? exclusion.reason ?? "Standard exclusion applied"
                    : "AI fraud engine assigns < 15% risk score",
                },
                {
                  step: "04",
                  label: exclusion.excluded ? "Claim blocked" : "UPI credited",
                  desc: exclusion.excluded
                    ? "The event is recorded but no payout is issued under policy terms"
                    : `₹${selectedDisruption.incomeProtected} in under 2 minutes`,
                },
              ].map((s, i) => (
                <div key={i} className="bg-gray-900/60 rounded-xl p-3.5">
                  <div className="text-gray-600 text-xs font-mono mb-1">{s.step}</div>
                  <div className="font-semibold text-white text-xs mb-1">{s.label}</div>
                  <div className="text-gray-500 text-xs leading-relaxed">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleFire}
            disabled={selected === null || firing}
            className="bg-red-500 hover:bg-red-400 disabled:opacity-40 disabled:cursor-not-allowed text-white px-10 py-4 rounded-2xl font-semibold text-lg flex items-center gap-3 transition-all btn-danger-glow"
          >
            {firing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Firing trigger...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Fire Disruption Trigger
              </>
            )}
          </button>
        </div>
        <p className="text-center text-gray-500 text-sm mt-4">
          This is a simulated demo. Covered events pay instantly; excluded events show the policy guardrails.
        </p>
      </div>
    </div>
  );
}
