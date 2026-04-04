"""
ZeroDown — Actuarial Pricing Model
Replaces flat-tier premium with a proper actuarial formula:

  Premium = Expected Loss + Risk Loading + Safety Margin

Where:
  Expected Loss  = claim_probability * avg_payout
  Risk Loading   = Expected Loss * risk_load_factor   (default 20%)
  Safety Margin  = (Expected Loss + Risk Loading) * margin_factor (default 15%)
"""

from dataclasses import dataclass
from typing import Optional
import math


# ── Historical base rates (per zone-risk tier) ───────────────────────────────
# Source: placeholder values; replace with real loss run data in Phase 2.
# Format: weekly claim probability (0–1) per risk tier

BASE_CLAIM_PROBABILITY: dict[str, float] = {
    "low":    0.08,   # ~8% chance of a qualifying disruption per week
    "medium": 0.18,   # ~18%
    "high":   0.32,   # ~32%
}

# Average payout per claim (₹), by tier
BASE_AVG_PAYOUT: dict[str, float] = {
    "low":    700.0,
    "medium": 1050.0,
    "high":   1600.0,
}

MAX_COVERAGE_BY_TIER: dict[str, float] = {
    "low": 1000.0,
    "medium": 1500.0,
    "high": 2000.0,
}

# Configurable loading factors
DEFAULT_RISK_LOAD_FACTOR: float = 0.20   # 20% risk loading
DEFAULT_EXPENSE_LOAD:    float = 0.12   # 12% servicing / ops load
DEFAULT_RESERVE_LOAD:    float = 0.08   # 8% reserve contribution
DEFAULT_SAFETY_MARGIN:    float = 0.15   # 15% safety margin
MIN_PREMIUM:              float = 20.0   # floor (₹), never go below this


@dataclass
class ActuarialInput:
    risk_tier: str                          # "low" | "medium" | "high"
    avg_daily_earnings: float               # worker's self-reported
    trust_score: int                        # 0–100; high trust → lower probability
    predicted_probability: Optional[float] = None   # from ML model if available
    risk_load_factor: float = DEFAULT_RISK_LOAD_FACTOR
    expense_load: float = DEFAULT_EXPENSE_LOAD
    reserve_load: float = DEFAULT_RESERVE_LOAD
    safety_margin: float = DEFAULT_SAFETY_MARGIN


@dataclass
class ActuarialResult:
    claim_probability: float
    average_payout: float
    expected_loss: float
    risk_loading: float
    expense_loading: float
    reserve_contribution: float
    safety_margin_amount: float
    gross_premium: float          # before rounding
    final_premium: float          # rounded, floor-applied
    loss_ratio_target: float      # expected_loss / final_premium
    breakdown: dict               # for display / audit


def _adjust_probability_for_trust(base_prob: float, trust_score: int) -> float:
    """
    Higher trust score → slightly lower effective probability
    (trusted workers are less likely to be in fraud/edge zones).
    Adjustment: ±10% linearly mapped over trust 50–95.
    """
    # Normalise trust to [-1, 1] range relative to midpoint 72
    normalised = (trust_score - 72) / 23.0          # 72 is mid, 23 is half-range
    normalised = max(-1.0, min(1.0, normalised))
    adjustment = normalised * 0.10                   # ±10%
    return max(0.01, base_prob * (1 - adjustment))


def calculate_actuarial_premium(inp: ActuarialInput) -> ActuarialResult:
    """
    Core actuarial pricing function.

    If a predicted_probability from ML is provided, it takes precedence
    over the historical base rate.
    """
    tier = inp.risk_tier.lower()
    if tier not in BASE_CLAIM_PROBABILITY:
        raise ValueError(f"Unknown risk tier: {tier}")

    # Step 1: Claim probability
    if inp.predicted_probability is not None:
        raw_prob = float(inp.predicted_probability)
    else:
        raw_prob = BASE_CLAIM_PROBABILITY[tier]

    claim_prob = _adjust_probability_for_trust(raw_prob, inp.trust_score)

    # Step 2: Average payout
    # Use earnings-based payout: cover 70% of daily earnings × 1.5 disruption days
    earnings_based_payout = inp.avg_daily_earnings * 0.70 * 1.5
    tier_floor_payout = BASE_AVG_PAYOUT[tier]
    avg_payout = max(earnings_based_payout, tier_floor_payout)

    # Step 3: Expected Loss
    expected_loss = claim_prob * avg_payout

    # Step 4: Risk Loading (covers variance / tail risk)
    risk_loading = expected_loss * inp.risk_load_factor

    # Step 5: Operating expenses + reserve contribution
    expense_loading = expected_loss * inp.expense_load
    reserve_contribution = expected_loss * inp.reserve_load

    # Step 6: Safety Margin (profit + solvency buffer)
    base = expected_loss + risk_loading + expense_loading + reserve_contribution
    safety_margin_amount = base * inp.safety_margin

    # Step 7: Gross premium
    gross_premium = (
        expected_loss
        + risk_loading
        + expense_loading
        + reserve_contribution
        + safety_margin_amount
    )

    # Step 8: Final premium — round to nearest ₹1, apply floor
    final_premium = max(MIN_PREMIUM, round(gross_premium))

    # Loss ratio target (what % of premium is expected to be paid out)
    loss_ratio_target = expected_loss / final_premium if final_premium > 0 else 0.0

    breakdown = {
        "claim_probability":    round(claim_prob, 4),
        "avg_payout":           round(avg_payout, 2),
        "expected_loss":        round(expected_loss, 2),
        "risk_loading":         round(risk_loading, 2),
        "expense_loading":      round(expense_loading, 2),
        "reserve_contribution": round(reserve_contribution, 2),
        "safety_margin_amount": round(safety_margin_amount, 2),
        "gross_premium":        round(gross_premium, 2),
        "final_premium":        final_premium,
        "loss_ratio_target":    round(loss_ratio_target, 4),
        "risk_load_factor":     inp.risk_load_factor,
        "expense_load_pct":     inp.expense_load,
        "reserve_load_pct":     inp.reserve_load,
        "safety_margin_pct":    inp.safety_margin,
        "coverage_utilisation": round(avg_payout / MAX_COVERAGE_BY_TIER[tier], 4),
    }

    return ActuarialResult(
        claim_probability=claim_prob,
        average_payout=avg_payout,
        expected_loss=expected_loss,
        risk_loading=risk_loading,
        expense_loading=expense_loading,
        reserve_contribution=reserve_contribution,
        safety_margin_amount=safety_margin_amount,
        gross_premium=gross_premium,
        final_premium=final_premium,
        loss_ratio_target=loss_ratio_target,
        breakdown=breakdown,
    )


# ── Simple probability estimator (no ML) ─────────────────────────────────────

def estimate_probability_from_history(
    historical_disruption_days: int,
    observation_weeks: int,
    zone_multiplier: float = 1.0,
) -> float:
    """
    Fallback probability estimator when no ML model is available.

    Args:
        historical_disruption_days: # of days with qualifying disruption in history
        observation_weeks:          # of weeks of history
        zone_multiplier:            zone-level uplift (e.g. 1.3 for flood-prone)

    Returns:
        Weekly claim probability (0–1)
    """
    if observation_weeks <= 0:
        return 0.15   # cold-start default
    # Convert daily disruptions to weekly probability using Poisson approximation
    daily_rate = historical_disruption_days / (observation_weeks * 7)
    weekly_prob = 1 - math.exp(-daily_rate * 7)
    return min(0.95, weekly_prob * zone_multiplier)
