"""Lead scoring engine — ranks each lead 1–10 based on data quality and
upsell potential. Higher = hotter lead, prioritize these first.

Scoring breakdown (100 pts max → divided by 10):
  Rating quality   : 0–25 pts  (Google star rating + review volume)
  Reachability     : 0–30 pts  (email found, phone found)
  Upsell potential : 0–25 pts  (no website = easy upsell, has website = redesign)
  Social presence  : 0–10 pts  (has social handle)
  Data completeness: 0–10 pts  (more fields = cleaner lead)
"""

from __future__ import annotations


def score_lead(lead: dict) -> dict:
    """Return the lead dict with score, grade, and reasons added."""
    pts = 0
    reasons: list[str] = []

    # --- Rating quality (0–25) -----------------------------------------------
    try:
        rating = float(lead.get("rating") or 0)
    except (ValueError, TypeError):
        rating = 0.0

    try:
        reviews = int(str(lead.get("reviews") or "0").replace(",", ""))
    except (ValueError, TypeError):
        reviews = 0

    if rating >= 4.5:
        pts += 15
        reasons.append(f"Excellent rating ({rating}★)")
    elif rating >= 4.0:
        pts += 10
        reasons.append(f"Good rating ({rating}★)")
    elif rating > 0:
        pts += 5
        reasons.append(f"Average rating ({rating}★)")

    if reviews >= 100:
        pts += 10
        reasons.append(f"High review count ({reviews})")
    elif reviews >= 30:
        pts += 6
        reasons.append(f"Decent review count ({reviews})")
    elif reviews > 0:
        pts += 3

    # --- Reachability (0–30) -------------------------------------------------
    email = (lead.get("email") or "").strip()
    phone = (lead.get("phone") or "").strip()

    if email:
        pts += 20
        reasons.append("Email found")
    if phone:
        pts += 10
        reasons.append("Phone found")

    # --- Upsell potential (0–25) ---------------------------------------------
    website = (lead.get("website") or "").strip()
    social = (lead.get("social") or "").strip()

    if not website and not social:
        pts += 25
        reasons.append("No web presence — high upsell potential")
    elif not website and social:
        pts += 20
        reasons.append("Social only — strong website upsell angle")
    elif website:
        pts += 12
        reasons.append("Has website — redesign opportunity")

    # --- Social presence (0–10) ----------------------------------------------
    if social:
        pts += 10
        reasons.append(f"Active on social ({social})")

    # --- Data completeness (0–10) --------------------------------------------
    filled = sum(1 for f in ("name", "email", "phone", "website", "rating")
                 if (lead.get(f) or "").strip())
    pts += min(filled * 2, 10)

    score = round(min(pts / 10, 10), 1)
    grade = (
        "🔥 Hot" if score >= 8 else
        "✅ Warm" if score >= 6 else
        "🌡️ Cool" if score >= 4 else
        "❄️ Cold"
    )

    return {
        **lead,
        "score": score,
        "grade": grade,
        "score_reasons": reasons,
    }


def score_leads(leads: list[dict]) -> list[dict]:
    """Score and sort a list of leads, hottest first."""
    scored = [score_lead(l) for l in leads]
    return sorted(scored, key=lambda l: l["score"], reverse=True)
