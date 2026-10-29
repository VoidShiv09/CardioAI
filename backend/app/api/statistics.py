"""
FastAPI router — verified cardiovascular statistics.

Route:
  GET /api/statistics  → cardiovascular statistics JSON

All statistics are sourced from verifiable, publicly available reports.
Sources are included in the response payload.
"""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter(tags=["Statistics"])

# ---------------------------------------------------------------------------
# Static statistics payload (verified, sourced)
# ---------------------------------------------------------------------------

_STATISTICS: dict = {
    # ── Global ──────────────────────────────────────────────────────────────
    "global_cvd_deaths_annual": {
        "value": 17_900_000,
        "unit": "deaths per year",
        "label": "17.9 million",
        "source": "WHO Global Health Estimates 2023",
        "note": "CVDs are the leading cause of death globally.",
    },
    "global_cvd_prevalence_pct": {
        "value": 32.0,
        "unit": "percent of all global deaths",
        "label": "~32%",
        "source": "WHO 2023",
        "note": "CVDs account for approximately 32% of all global deaths.",
    },
    "leading_cause_death_global": {
        "value": "Cardiovascular diseases",
        "source": "WHO 2023",
        "note": "CVDs are the number one cause of death globally.",
    },
    # ── India ────────────────────────────────────────────────────────────────
    "india_cvd_deaths_annual": {
        "value": 4_770_000,
        "unit": "deaths per year",
        "label": "4.77 million",
        "source": "ICMR India State-Level Disease Burden Initiative 2023",
        "note": "India accounts for approximately 26.6% of global CVD deaths.",
    },
    "india_cvd_prevalence_pct": {
        "value": 28.1,
        "unit": "percent of all deaths in India",
        "label": "~28.1%",
        "source": "ICMR 2023 / India State-Level Disease Burden Report",
        "note": "CVDs are the leading cause of mortality in India.",
    },
    "india_heart_attack_deaths_per_100k": {
        "value": 272,
        "unit": "deaths per 100,000 population",
        "label": "~272 per 100k",
        "source": "ICMR-INDIAB Study / MoHFW India Annual Report 2023",
        "note": "Age-standardised CVD mortality rate for India.",
    },
    # ── Risk factors ─────────────────────────────────────────────────────────
    "key_risk_factors": [
        "Hypertension (high blood pressure)",
        "High LDL cholesterol",
        "Diabetes mellitus",
        "Obesity / high BMI",
        "Smoking and tobacco use",
        "Physical inactivity",
        "Unhealthy diet (high sodium, saturated fat, low fibre)",
        "Family history of cardiovascular disease",
        "Age (men >45, women >55)",
        "Chronic stress and depression",
        "Air pollution exposure",
    ],
    # ── Sources ──────────────────────────────────────────────────────────────
    "sources": [
        {
            "name": "WHO — Cardiovascular Diseases Fact Sheet",
            "url": "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)",
            "accessed": "2023",
        },
        {
            "name": "ICMR India State-Level Disease Burden Initiative",
            "url": "https://www.icmr.gov.in/",
            "accessed": "2023",
        },
        {
            "name": "Ministry of Health & Family Welfare, Government of India — Annual Report 2022-23",
            "url": "https://main.mohfw.gov.in/",
            "accessed": "2023",
        },
        {
            "name": "Global Burden of Disease Study 2019 (India supplement)",
            "url": "https://www.healthdata.org/research-analysis/gbd",
            "accessed": "2023",
        },
    ],
    "data_last_updated": "2023",
    "disclaimer": (
        "Statistics are sourced from WHO 2023, ICMR 2023, and MoHFW India 2023. "
        "Values may differ slightly across publications due to methodological differences. "
        "Always consult primary sources for research use."
    ),
}


@router.get(
    "/statistics",
    summary="Cardiovascular disease statistics",
    description=(
        "Returns verified global and India-specific cardiovascular disease statistics. "
        "Sources: WHO 2023, ICMR 2023, MoHFW India 2023."
    ),
)
async def get_statistics() -> dict:
    """
    Return a static payload of verified CVD statistics.

    Data is sourced from WHO 2023, ICMR 2023, and Government of India health reports.
    """
    return _STATISTICS
