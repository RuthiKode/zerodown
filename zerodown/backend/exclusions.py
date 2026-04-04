"""
ZeroDown — Standard Insurance Exclusions
Centralized exclusion checks applied during claim validation.
Each checker returns (excluded: bool, reason: str).
"""

from dataclasses import dataclass, field
from typing import Optional
from datetime import date


@dataclass
class ClaimEvent:
    """Minimal event context passed into exclusion checks."""
    trigger_type: str                        # e.g. "heavy_rainfall", "zone_lockdown"
    zone: str
    event_date: date
    declared_emergency: bool = False         # govt-declared national emergency
    government_ordered: bool = False         # direct govt action caused the loss
    pandemic_active: bool = False            # WHO/ICMR pandemic/epidemic flag
    involves_armed_conflict: bool = False    # war / insurgency in zone
    involves_terrorism: bool = False         # confirmed terror event
    involves_nuclear: bool = False           # nuclear / radiological event
    force_majeure_declared: bool = False     # insurer-level FM clause triggered


@dataclass
class ExclusionResult:
    excluded: bool
    reason: Optional[str] = None
    exclusion_code: Optional[str] = None


# ── Individual exclusion checks ──────────────────────────────────────────────

def check_war(event: ClaimEvent) -> ExclusionResult:
    """Exclude losses caused by war, invasion, armed conflict, or civil war."""
    if event.involves_armed_conflict:
        return ExclusionResult(
            excluded=True,
            reason="Loss caused by armed conflict or war — excluded under policy.",
            exclusion_code="EX_WAR"
        )
    return ExclusionResult(excluded=False)


def check_terrorism(event: ClaimEvent) -> ExclusionResult:
    """Exclude losses directly caused by a confirmed terrorism event."""
    if event.involves_terrorism:
        return ExclusionResult(
            excluded=True,
            reason="Loss caused by terrorism event — excluded under policy.",
            exclusion_code="EX_TERROR"
        )
    return ExclusionResult(excluded=False)


def check_nuclear(event: ClaimEvent) -> ExclusionResult:
    """Exclude nuclear, radiological, or chemical warfare events."""
    if event.involves_nuclear:
        return ExclusionResult(
            excluded=True,
            reason="Loss caused by nuclear or radiological event — excluded under policy.",
            exclusion_code="EX_NUCLEAR"
        )
    return ExclusionResult(excluded=False)


def check_pandemic(event: ClaimEvent) -> ExclusionResult:
    """
    Exclude losses where the PRIMARY cause is a declared pandemic/epidemic.
    Note: secondary disruptions from pandemics (e.g. weather during pandemic)
    are NOT excluded — only direct pandemic causation is.
    """
    PANDEMIC_TRIGGERS = {"pandemic_lockdown", "epidemic_closure", "health_emergency"}
    if event.pandemic_active and event.trigger_type in PANDEMIC_TRIGGERS:
        return ExclusionResult(
            excluded=True,
            reason="Loss primarily caused by pandemic/epidemic declaration — excluded under policy.",
            exclusion_code="EX_PANDEMIC"
        )
    return ExclusionResult(excluded=False)


def check_government_action(event: ClaimEvent) -> ExclusionResult:
    """
    Exclude losses caused DIRECTLY by government confiscation, nationalisation,
    or regulatory action targeted at the insured.
    Does NOT exclude incidental curfews (those are covered disruptions).
    """
    GOVT_DIRECT_TRIGGERS = {"govt_seizure", "nationalisation", "regulatory_ban"}
    if event.government_ordered and event.trigger_type in GOVT_DIRECT_TRIGGERS:
        return ExclusionResult(
            excluded=True,
            reason="Loss directly caused by targeted government action — excluded under policy.",
            exclusion_code="EX_GOVT_ACTION"
        )
    return ExclusionResult(excluded=False)


def check_force_majeure(event: ClaimEvent) -> ExclusionResult:
    """
    Broad force majeure clause — applied only when explicitly declared
    by the insurer (e.g. catastrophic nationwide event exhausting reserves).
    """
    if event.force_majeure_declared:
        return ExclusionResult(
            excluded=True,
            reason="Force majeure declared by insurer — claim suspended pending review.",
            exclusion_code="EX_FORCE_MAJEURE"
        )
    return ExclusionResult(excluded=False)


# ── Master exclusion runner ───────────────────────────────────────────────────

EXCLUSION_CHECKS = [
    check_war,
    check_terrorism,
    check_nuclear,
    check_pandemic,
    check_government_action,
    check_force_majeure,
]


def run_exclusions(event: ClaimEvent) -> ExclusionResult:
    """
    Run all exclusion checks in order.
    Returns the first triggered exclusion, or ExclusionResult(excluded=False).
    """
    for check in EXCLUSION_CHECKS:
        result = check(event)
        if result.excluded:
            return result
    return ExclusionResult(excluded=False)


# ── Policy exclusions list (for policy object) ────────────────────────────────

STANDARD_EXCLUSIONS: list[dict] = [
    {"code": "EX_WAR",           "label": "War & Armed Conflict",       "description": "Losses arising from war, invasion, or civil armed conflict."},
    {"code": "EX_TERROR",        "label": "Terrorism",                   "description": "Losses directly caused by confirmed terrorist acts."},
    {"code": "EX_NUCLEAR",       "label": "Nuclear / Radiological",      "description": "Any nuclear, radiological, or chemical warfare event."},
    {"code": "EX_PANDEMIC",      "label": "Pandemic / Epidemic",         "description": "Income loss where primary cause is a declared pandemic or epidemic."},
    {"code": "EX_GOVT_ACTION",   "label": "Government Action",           "description": "Direct government seizure, nationalisation, or regulatory ban targeting the insured."},
    {"code": "EX_FORCE_MAJEURE", "label": "Force Majeure",               "description": "Insurer-declared force majeure suspending all claims."},
    {"code": "EX_HEALTH",        "label": "Health / Life / Accident",    "description": "Health, life, accident, or medical expenses — not covered."},
    {"code": "EX_VEHICLE",       "label": "Vehicle Repair / Damage",     "description": "Mechanical breakdown, vehicle repair, or damage costs — not covered."},
]
