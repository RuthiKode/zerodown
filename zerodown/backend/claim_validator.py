"""
ZeroDown — Claim Validation Pipeline
Wires exclusions.py into the claim approval flow.

Add this to your FastAPI claims router (backend/api/claims/validator.py).
"""

from dataclasses import dataclass
from typing import Optional
from datetime import date

from exclusions import ClaimEvent, run_exclusions, ExclusionResult


@dataclass
class ClaimRequest:
    claim_id: str
    worker_id: str
    trigger_type: str           # e.g. "heavy_rainfall", "severe_aqi"
    zone: str
    event_date: date
    gps_in_zone: bool
    activity_dropped: bool
    fraud_score: float          # 0–1 from fraud engine
    # Contextual flags (populated from event metadata or manual review)
    declared_emergency: bool = False
    government_ordered: bool = False
    pandemic_active: bool = False
    involves_armed_conflict: bool = False
    involves_terrorism: bool = False
    involves_nuclear: bool = False
    force_majeure_declared: bool = False


@dataclass
class ValidationResult:
    approved: bool
    rejection_reason: Optional[str] = None
    rejection_code: Optional[str] = None
    fraud_flagged: bool = False


FRAUD_THRESHOLD = 0.75


def validate_claim(req: ClaimRequest) -> ValidationResult:
    """
    Full claim validation pipeline:
      1. Exclusion check  → hard reject if excluded
      2. GPS validation   → must be in zone
      3. Activity check   → delivery count must have dropped
      4. Fraud threshold  → score must be below 0.75
    """

    # ── Step 1: Exclusions ────────────────────────────────────────────────────
    event = ClaimEvent(
        trigger_type=req.trigger_type,
        zone=req.zone,
        event_date=req.event_date,
        declared_emergency=req.declared_emergency,
        government_ordered=req.government_ordered,
        pandemic_active=req.pandemic_active,
        involves_armed_conflict=req.involves_armed_conflict,
        involves_terrorism=req.involves_terrorism,
        involves_nuclear=req.involves_nuclear,
        force_majeure_declared=req.force_majeure_declared,
    )

    exclusion: ExclusionResult = run_exclusions(event)
    if exclusion.excluded:
        return ValidationResult(
            approved=False,
            rejection_reason=exclusion.reason,
            rejection_code=exclusion.exclusion_code,
        )

    # ── Step 2: GPS zone validation ───────────────────────────────────────────
    if not req.gps_in_zone:
        return ValidationResult(
            approved=False,
            rejection_reason="Worker GPS location not within the declared disruption zone.",
            rejection_code="REJECT_GPS_MISMATCH",
        )

    # ── Step 3: Activity validation ───────────────────────────────────────────
    if not req.activity_dropped:
        return ValidationResult(
            approved=False,
            rejection_reason="No significant drop in delivery activity detected during event window.",
            rejection_code="REJECT_NO_ACTIVITY_DROP",
        )

    # ── Step 4: Fraud threshold ───────────────────────────────────────────────
    if req.fraud_score >= FRAUD_THRESHOLD:
        return ValidationResult(
            approved=False,
            rejection_reason=f"Fraud score {req.fraud_score:.2f} exceeds threshold {FRAUD_THRESHOLD}.",
            rejection_code="REJECT_FRAUD_FLAG",
            fraud_flagged=True,
        )

    return ValidationResult(approved=True)


# ── Quick smoke test ──────────────────────────────────────────────────────────

if __name__ == "__main__":
    # Should PASS
    good = ClaimRequest(
        claim_id="CLM-001", worker_id="W-100",
        trigger_type="heavy_rainfall", zone="Koramangala",
        event_date=date.today(), gps_in_zone=True,
        activity_dropped=True, fraud_score=0.06,
    )
    print("Good claim:", validate_claim(good))

    # Should FAIL — excluded (pandemic)
    pandemic = ClaimRequest(
        claim_id="CLM-002", worker_id="W-101",
        trigger_type="pandemic_lockdown", zone="Andheri",
        event_date=date.today(), gps_in_zone=True,
        activity_dropped=True, fraud_score=0.04,
        pandemic_active=True,
    )
    print("Pandemic claim:", validate_claim(pandemic))

    # Should FAIL — fraud
    fraud = ClaimRequest(
        claim_id="CLM-003", worker_id="W-102",
        trigger_type="heavy_rainfall", zone="Bandra",
        event_date=date.today(), gps_in_zone=True,
        activity_dropped=True, fraud_score=0.88,
    )
    print("Fraud claim:", validate_claim(fraud))
