# LeadFlow — AI Lead Generation Agent

> Find qualified business leads with AI-written personalized outreach, automatic scoring, and n8n-powered delivery to Slack, Google Sheets, and email.

**Stack:** Next.js · FastAPI · Claude API · Apify · Scrapling · n8n

## Architecture

```
Next.js UI → FastAPI Agent → n8n Workflow
                  ↓               ↓
           Apify (scrape)    Google Sheets
           Scrapling (enrich) Slack alerts
           Claude (openers)  Gmail summary
           Scorer (rank)     Webhook response
```

## Features

| Feature | Description |
|---|---|
| 🔍 Lead Discovery | Apify scrapes Google Maps for real businesses |
| 📧 Contact Enrichment | Scrapling visits each website to find emails + socials |
| 🤖 AI Openers | Claude writes personalized outreach per lead |
| 🏆 Lead Scoring | 1–10 score based on rating, reachability, upsell potential |
| ⚙️ n8n Automation | Orchestrates delivery to Sheets, Slack, Gmail |
| 📅 Scheduled Runs | Auto-runs every Monday 09:00 |
| 📊 Google Sheets | All leads auto-appended |
| 🔔 Slack Alerts | Hot leads (8+/10) pinged instantly |
| 📬 Email Delivery | Summary email after every run |
| 🗂️ Lead Drawer | Click any lead → full details + copy opener + WhatsApp |

## Quick Start

```bash
# 1. Frontend
npm install && npm run dev

# 2. Agent backend
cd agent && pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 3. n8n — import n8n/workflow.json, add credentials, activate
```

## Environment Variables

**.env.local**
```
NEXT_PUBLIC_AGENT_URL=http://localhost:8000
```

**agentic-operator/.env**
```
ANTHROPIC_API_KEY=sk-ant-...
APIFY_TOKEN=apify_api_...
OUTREACH_SENDER_NAME=Faris
OUTREACH_PORTFOLIO=farismansour.netlify.app
```
