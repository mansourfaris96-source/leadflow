# LeadFlow — Google Sheets Schema

Create a sheet named **Leads** with these exact column headers in row 1:

| Column | Header | Description |
|---|---|---|
| A | name | Business name |
| B | email | Contact email |
| C | phone | Phone number |
| D | website | Website URL |
| E | rating | Google rating (e.g. 4.8) |
| F | reviews | Review count |
| G | social | Social handle (e.g. IG @name) |
| H | score | Lead score 1–10 |
| I | grade | 🔥 Hot / ✅ Warm / 🌡️ Cool / ❄️ Cold |
| J | score_reasons | Comma-separated scoring reasons |
| K | dm_opener_en | AI-written English opener |
| L | wa_link_en | WhatsApp deep link with opener pre-filled |
| M | found_at | ISO timestamp when lead was found |
| N | **status** | `new` → `contacted` → `follow_up_1` → `follow_up_2` → `cold` / `won` |
| O | **contacted_at** | ISO timestamp when first outreach was sent |
| P | **follow_up_1_at** | ISO timestamp when FU1 was sent (Day 3) |
| Q | **follow_up_2_at** | ISO timestamp when FU2 was sent (Day 7) |
| R | **follow_up_1_message** | Claude-written Day-3 message |
| S | **follow_up_2_message** | Claude-written Day-7 message |

## Status Flow

```
new          ← lead just found, not yet contacted
  ↓
contacted    ← first opener sent (set this manually or via n8n)
  ↓ (Day 3+, no reply)
follow_up_1  ← n8n auto-sends Day-3 follow-up via Claude
  ↓ (Day 7+, no reply)
follow_up_2  ← n8n auto-sends Day-7 final follow-up via Claude
  ↓ (Day 14+, no reply)
cold         ← n8n marks cold, no more messages

OR at any point:
  won        ← you mark manually when client responds positively
  lost       ← you mark manually when client declines
```

## How to Mark a Lead as "Contacted"

After you send the opener (via WhatsApp or email), update column N for that row to `contacted` and set column O (contacted_at) to today's date in ISO format (e.g. `2026-06-24T09:00:00.000Z`).

The n8n follow-up workflow checks this every morning at 09:00 and handles the rest automatically.

## Conditional Formatting (Recommended)

Apply these background colors to column N for visual status tracking:

| Value | Color |
|---|---|
| new | #1e293b (dark blue) |
| contacted | #1c3a2b (dark green) |
| follow_up_1 | #2d2a14 (dark yellow) |
| follow_up_2 | #2a1f14 (dark orange) |
| cold | #1f1f1f (dark grey) |
| won | #0f2d1a (bright green) |
