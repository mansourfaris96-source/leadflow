"""LeadFlow FastAPI backend.

Wraps the existing agentic-operator pipeline (Apify → Scrapling → Claude openers)
and adds scoring. Exposes one endpoint: POST /run-agent

Run locally:
    pip install fastapi uvicorn python-dotenv
    uvicorn main:app --reload --port 8000

Environment variables (copy from agentic-operator/.env):
    ANTHROPIC_API_KEY, APIFY_TOKEN, OUTREACH_SENDER_NAME, OUTREACH_PORTFOLIO
"""

from __future__ import annotations

import asyncio
import json
import os
import sys
from pathlib import Path
from typing import AsyncGenerator

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

# Point to your existing agentic-operator package
AGENT_ROOT = Path(__file__).resolve().parent.parent.parent / "agentic-operator"
sys.path.insert(0, str(AGENT_ROOT))

from scorer import score_leads      # local scorer.py
from followup import generate_followup  # local followup.py

app = FastAPI(title="LeadFlow Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten in production
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------

class RunRequest(BaseModel):
    business_type: str              # e.g. "Coffee Shops"
    city: str                       # e.g. "Dubai"
    limit: int = 15                 # max leads to return
    user_email: str | None = None   # for n8n delivery


class LeadOut(BaseModel):
    name: str
    website: str
    email: str
    phone: str
    rating: str
    reviews: str
    social: str
    dm_opener_en: str
    wa_link_en: str
    score: float
    grade: str
    score_reasons: list[str]


class FollowUpRequest(BaseModel):
    lead: dict                  # full lead object from Google Sheets row
    sequence: int               # 1 = Day-3, 2 = Day-7


class FollowUpResponse(BaseModel):
    sequence: int
    message: str
    lead_name: str


# ---------------------------------------------------------------------------
# Core pipeline (sync, runs in thread pool)
# ---------------------------------------------------------------------------

def _run_pipeline(business_type: str, city: str, limit: int) -> list[dict]:
    """Run Apify → Scrapling → Claude openers → scorer, return scored leads."""
    from pathlib import Path as P
    import tempfile

    workspace = P(tempfile.mkdtemp())

    # 1. Scrape via Apify
    from agentic.tools.apify import scrape_leads
    scrape_leads(workspace, query=f"{business_type} in {city}", max_results=limit)

    # 2. Enrich via Scrapling
    try:
        from agentic.tools.enrich import enrich_leads
        enrich_leads(workspace, limit=limit)
    except Exception:
        pass  # enrichment is best-effort; continue if Scrapling unavailable

    # 3. Draft openers via Claude
    from agentic.tools.draft import draft_openers
    draft_openers(workspace)

    # 4. Read output CSV
    import csv
    leads_path = workspace / "leads.csv"
    if not leads_path.exists():
        return []

    with leads_path.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))

    # 5. Score and sort
    return score_leads(rows)


# ---------------------------------------------------------------------------
# Streaming endpoint — emits SSE events so the UI shows live progress
# ---------------------------------------------------------------------------

async def _stream_pipeline(business_type: str, city: str, limit: int) -> AsyncGenerator[str, None]:
    """Yield server-sent events as the pipeline progresses."""

    def emit(event: str, data: dict) -> str:
        return f"event: {event}\ndata: {json.dumps(data)}\n\n"

    yield emit("status", {"step": "scraping", "message": f"Searching Google Maps for {business_type} in {city}…"})
    await asyncio.sleep(0.1)

    try:
        leads = await asyncio.get_event_loop().run_in_executor(
            None, _run_pipeline, business_type, city, limit
        )
    except Exception as exc:
        yield emit("error", {"message": str(exc)})
        return

    yield emit("status", {"step": "enriching", "message": f"Enriching {len(leads)} websites…"})
    await asyncio.sleep(0.1)

    yield emit("status", {"step": "writing", "message": "Writing AI-personalized openers…"})
    await asyncio.sleep(0.1)

    yield emit("status", {"step": "scoring", "message": "Scoring and ranking leads…"})
    await asyncio.sleep(0.1)

    yield emit("done", {"leads": leads, "total": len(leads)})


@app.post("/run-agent/stream")
async def run_agent_stream(body: RunRequest):
    """Streaming SSE endpoint — use this from the Next.js frontend."""
    return StreamingResponse(
        _stream_pipeline(body.business_type, body.city, body.limit),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.post("/run-agent", response_model=list[LeadOut])
async def run_agent(body: RunRequest):
    """Standard JSON endpoint — used by n8n webhook workflow."""
    try:
        leads = await asyncio.get_event_loop().run_in_executor(
            None, _run_pipeline, body.business_type, body.city, body.limit
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    return leads


@app.post("/generate-followup", response_model=FollowUpResponse)
async def generate_followup_endpoint(body: FollowUpRequest):
    """Generate a follow-up message for a lead.

    Called by n8n at Day 3 (sequence=1) and Day 7 (sequence=2).
    Returns the Claude-written message so n8n can send it via Gmail/WhatsApp.
    """
    if body.sequence not in (1, 2):
        raise HTTPException(status_code=400, detail="sequence must be 1 or 2")
    try:
        message = await asyncio.get_event_loop().run_in_executor(
            None, generate_followup, body.lead, body.sequence
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    return FollowUpResponse(
        sequence=body.sequence,
        message=message,
        lead_name=body.lead.get("name") or body.lead.get("shop_name") or "Unknown",
    )


@app.get("/health")
def health():
    return {"status": "ok", "version": "1.0.0"}
