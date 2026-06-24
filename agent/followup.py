"""Follow-up message generator — Claude writes the Day 3 and Day 7 follow-ups
for each lead, tuned to the sequence position and the lead's original angle.

Sequence cadence:
  Day 0  → original opener (already built by draft.py)
  Day 3  → Follow-up #1: short, human, references the original message
  Day 7  → Follow-up #2: different angle, creates mild urgency
  Day 14 → Lead marked "cold" automatically, no more messages

Each follow-up is deliberately shorter and softer than the opener —
high-pressure follow-ups kill deals. The goal is a gentle nudge, not a wall.
"""

from __future__ import annotations

import os
import anthropic

_client: anthropic.Anthropic | None = None


def _get_client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
    return _client


# --- Prompt templates -------------------------------------------------------

_SYSTEM = """You are a friendly, professional outreach specialist writing short
follow-up messages for a web design / AI automation freelancer named {sender}.
Keep messages conversational, brief (3–5 sentences max), and never pushy.
The goal is a gentle nudge — not a sales pitch.
Write ONLY the message body, no subject line, no preamble."""


_FU1_PROMPT = """Write a short Day-3 follow-up message for this lead.

Lead name: {name}
Business type: {business_type}
Original opener sent: {opener}
Sender name: {sender}
Portfolio: {portfolio}

The follow-up should:
- Open by referencing that you sent a message a few days ago
- Be 3 sentences max
- Ask a simple yes/no question ("Would a quick mockup be useful?")
- Include the portfolio link at the end
- Feel human, not automated"""


_FU2_PROMPT = """Write a short Day-7 follow-up message for this lead.
This is the second and final follow-up — after this they won't hear from us.

Lead name: {name}
Business type: {business_type}
Original opener sent: {opener}
Sender name: {sender}
Portfolio: {portfolio}

The follow-up should:
- Acknowledge this is the last message (keeps it respectful)
- Offer something small and free (e.g., a quick audit, a single page mockup idea)
- Create mild, honest urgency (e.g., "I'm taking on 2 more clients this month")
- Be 4 sentences max
- Include the portfolio link"""


def generate_followup(lead: dict, sequence: int) -> str:
    """Generate a follow-up message for a lead.

    Args:
        lead: dict with keys name, dm_opener_en, website, rating, etc.
        sequence: 1 (Day 3) or 2 (Day 7)

    Returns:
        The follow-up message as a string.
    """
    if sequence not in (1, 2):
        raise ValueError(f"sequence must be 1 or 2, got {sequence}")

    sender = os.getenv("OUTREACH_SENDER_NAME", "Faris")
    portfolio = os.getenv("OUTREACH_PORTFOLIO", "farismansour.netlify.app")

    # Infer business type from opener or name
    name = (lead.get("name") or lead.get("shop_name") or "there").strip()
    opener = (lead.get("dm_opener_en") or "").strip()
    business_type = lead.get("business_type") or "business"

    template = _FU1_PROMPT if sequence == 1 else _FU2_PROMPT
    user_prompt = template.format(
        name=name,
        business_type=business_type,
        opener=opener[:400] + ("…" if len(opener) > 400 else ""),
        sender=sender,
        portfolio=portfolio,
    )

    response = _get_client().messages.create(
        model="claude-sonnet-4-6",
        max_tokens=400,
        system=_SYSTEM.format(sender=sender),
        messages=[{"role": "user", "content": user_prompt}],
    )
    return response.content[0].text.strip()


def generate_followups_batch(leads: list[dict], sequence: int) -> list[dict]:
    """Add follow_up_{sequence} key to each lead dict. Returns updated leads."""
    key = f"follow_up_{sequence}"
    for lead in leads:
        try:
            lead[key] = generate_followup(lead, sequence)
        except Exception as exc:
            lead[key] = f"[Error generating follow-up: {exc}]"
    return leads
