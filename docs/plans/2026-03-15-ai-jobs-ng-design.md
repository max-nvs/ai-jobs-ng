# AI Exposure of the Nigerian Job Market — Design Document

**Date:** 2026-03-15
**Author:** Silas (Engineering) + Design Council (Kael, Mara, Tunde)
**Status:** Approved
**Inspired by:** [Andrej Karpathy's AI Exposure of the US Job Market](https://karpathy.ai/jobs/)

---

## 1. Product Overview

**Name:** AI Exposure of the Nigerian Job Market
**URL:** Ships under Max's personal portfolio domain (e.g., `ayobami.dev/ai-jobs-ng`)
**Tagline:** "How exposed is your job to AI? 250+ Nigerian occupations scored."

A single-page interactive treemap visualization showing AI exposure scores (0–10) for 250+ Nigerian occupations. Adapted from Karpathy's US version but localized with Nigerian-specific jobs, employment estimates, and context.

### What Makes It Unique

- First of its kind for Nigeria / Africa
- Includes informal sector jobs no one else has scored (POS agents, okada riders, generator technicians, etc.)
- Rides the wave of Karpathy's viral US version (released 2026-03-15)
- Each job has a click-to-expand rationale explaining the score in conversational tone

### Goals

1. **Portfolio piece** — high-visibility project demonstrating data product capability
2. **Viral shareability** — designed to spread on Nigerian Twitter/X and LinkedIn
3. **Speed** — ship in 1-2 days to ride the Karpathy wave

---

## 2. Data Pipeline

### Step 1 — Build the Occupation List

Start from Karpathy's 342 US occupations as a base:
- Remove ~100 irrelevant US-specific occupations
- Add ~50-80 Nigeria-specific occupations across formal and informal sectors

**Nigeria-specific additions (examples):**

| Category | Jobs |
|----------|------|
| **Informal transport** | Okada rider, danfo driver, keke napep driver, vulcanizer |
| **Informal commerce** | POS agent, market trader, suya seller, pepper grinder, sachet water producer |
| **Informal services** | Roadside mechanic, generator technician, agbero (tout), borehole driller |
| **Formal but distinct** | NYSC corp member, bank teller (massive in Nigeria), oil rig worker, telecom tower technician, Nollywood actor/actress |
| **Traditional** | Juju/traditional healer, herbalist |
| **Emerging** | Betting shop operator, crypto P2P trader, solar installer, fintech agent |

**Target: 250–300 occupations**

### Step 2 — Estimate Employment Volumes

- Use NBS 2023 Labor Force Survey sector totals as anchors
- Distribute within sectors using proportional estimates
- Label transparently: "Employment estimates based on NBS sector data and analysis"
- Relative sizes matter more than exact numbers for the treemap

### Step 3 — Score with LLM

For each occupation, send a structured prompt to Claude API:
- Occupation title
- Brief description of typical tasks in the Nigerian context
- Scoring rubric:
  - **0–1:** Entirely physical, no digitizable core task
  - **2–3:** Primarily physical with minor digital-adjacent tasks
  - **4–5:** Mix of physical and information tasks
  - **6–7:** Primarily information work, some tasks already automatable
  - **8–9:** Almost entirely digital/information work, high automation potential
  - **10:** Fully automatable by current AI capabilities

**Output per job:**
```json
{
  "title": "POS Agent",
  "score": 3,
  "rationale": "POS agents primarily handle physical cash-to-digital transactions, requiring in-person presence at their terminal. While the verification and processing side could be automated, the human trust element and physical cash handling that defines the role in Nigeria's cash-heavy economy keeps exposure low.",
  "sector": "Financial Services",
  "employment_estimate": 1200000,
  "nigeria_unique": true,
  "aliases": ["POS operator", "mobile money agent"]
}
```

**Rationale tone:** Conversational, 2-3 sentences. Not clinical. Should read like an informed person explaining it to a friend.

### Step 4 — Generate JSON Dataset

Final output: a single `jobs.json` file with all occupations, scores, rationales, employment estimates, sector groupings, aliases, and Nigeria-unique flags.

---

## 3. Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| **Page** | Static HTML/CSS/JS | No build step, instant deploy, fastest to ship |
| **Visualization** | D3.js treemap | Full control, same approach as Karpathy |
| **Hosting** | Netlify free tier | Zero cost, instant deploys |
| **Data** | Static JSON file | No backend, no API, no database |
| **Scoring** | Claude API (one-time batch) | Generate scores locally during dev, bake into JSON |
| **Fonts** | Inter (Google Fonts) | Modern, readable, clean |
| **OG Images** | Pre-generated PNGs | Top 30-50 jobs get custom share previews |

**No backend.** The LLM scoring happens once during development. The deployed site is purely static — HTML + JS + a JSON file.

---

## 4. UI / UX Design

### Color System (Design Council approved)

**Exposure gradient:** Navy → Amber → Coral
- `#0E2A47` (navy) — safe jobs (0–1)
- `#1A4A6E` — low exposure (2–3)
- `#C9A227` (amber) — moderate (4–6)
- `#D4553A` (coral) — high exposure (7–8)
- `#B22222` (deep red) — maximum exposure (9–10)

Continuous gradient mapped to the 0–10 scale. Avoids generic green/yellow/red that every data viz uses.

**Background:** `#0A0A0A` (near black) or `#F4F6F8` (off-white) — TBD based on which makes the treemap colors pop more.

### Page Layout (single page, top to bottom)

```
┌─────────────────────────────────────────┐
│  HEADER                                  │
│  Title (Inter 700, 48px desktop/32px mob)│
│  Tagline + attribution                   │
│  Summary stats: avg score | total jobs | │
│  % high risk | % low risk                │
├─────────────────────────────────────────┤
│  SEARCH BAR (prominent, full width)      │
│  Fuzzy search with autocomplete          │
│  + "Nigeria-unique jobs" toggle button   │
├─────────────────────────────────────────┤
│                                          │
│  TREEMAP (full width, ~60vh height)      │
│  Size = employment volume                │
│  Color = exposure score (navy→coral)     │
│  Hover = job title + score               │
│  Click = opens rationale panel           │
│                                          │
├─────────────────────────────────────────┤
│  FOOTER                                  │
│  Methodology note                        │
│  Data sources + credits                  │
│  "Built by Ayobami" + portfolio link     │
│  Share buttons (Twitter, LinkedIn, copy) │
└─────────────────────────────────────────┘
```

### Rationale Panel (Design Council approved)

- **Desktop (≥768px):** Right side panel, 320px wide, slides in on job click
- **Mobile (<768px):** Bottom drawer, slides up
- **Content:** Job title, score (large number with color), sector tag, conversational rationale, employment estimate
- **The treemap stays visible at all times** — the panel never obscures it

### Mobile Responsive

- **≥768px:** Full treemap with side panel
- **<768px:** Treemap converts to a **sorted list view** — treemaps are unreadable on small screens
- Each job renders as a card: title, score bar, sector tag, expandable rationale
- List is sortable by score (high→low, low→high) and filterable by sector

### Search (Design Council: non-negotiable)

- Prominent position above treemap
- Fuzzy matching with Nigerian alias map:
  - "banker" → Bank Teller, Financial Manager
  - "developer" → Software Developer
  - "driver" → Danfo Driver, Okada Rider, Taxi Driver, Keke Napep Driver
  - "teacher" → Primary School Teacher, Secondary School Teacher, University Lecturer
- Autocomplete dropdown showing matches as user types
- On select, scrolls to / highlights the job in the treemap (desktop) or card list (mobile)

### Nigeria-Unique Jobs Filter

- Single toggle button near search bar: "Show Nigeria-unique jobs"
- When active: highlights Nigeria-unique cells in the treemap, dims all others
- On mobile list view: filters to show only Nigeria-unique jobs

### Typography

| Element | Font | Size | Weight | Letter-spacing |
|---------|------|------|--------|----------------|
| Title | Inter | 48px desktop / 32px mobile | 700 | -0.02em |
| Subtitle/tagline | Inter | 18px / 16px | 400 | 0 |
| Stat numbers | Inter | 36px / 28px | 700 | -0.01em |
| Stat labels | Inter | 14px / 12px | 400 | 0.02em |
| Job title (treemap) | Inter | Dynamic based on cell size | 600 | 0 |
| Rationale text | Inter | 16px / 15px | 400 | 0 |
| Search input | Inter | 16px | 400 | 0 |

---

## 5. Sharing & Virality

### URL Fragments

Each job gets a shareable URL: `ayobami.dev/ai-jobs-ng#pos-agent`
- Opening a direct link scrolls to / highlights that job and auto-opens the rationale panel

### Open Graph Meta Tags

**Default OG image:** Treemap overview with title overlay (1200x630px)

**Per-job OG images (top 30-50 jobs):**
- Pre-generated during build
- Shows: job title (large), score as big colored number, one-line rationale excerpt
- 1200x630px, branded with the navy/coral palette
- These are the virality engine — when someone shares "Software Developer: 8/10" on Twitter, the preview card does the selling

### Share Buttons

- Twitter/X: Pre-filled tweet — "My job as a [Job Title] scores [X]/10 on AI exposure. How about yours? [link]"
- LinkedIn: Similar pre-filled share
- Copy link button

---

## 6. Attribution & Credibility

Bottom of page, clear and honest:

> **Methodology:** 250+ Nigerian occupations scored for AI exposure on a 0–10 scale using Claude (Anthropic) with a structured rubric. Employment estimates based on Nigeria's National Bureau of Statistics sector data. Occupation list adapted from the U.S. Bureau of Labor Statistics with Nigeria-specific additions covering formal and informal sectors.
>
> **Inspiration:** [Andrej Karpathy's AI Exposure of the US Job Market](https://karpathy.ai/jobs/)
>
> This is an AI-powered analysis, not academic research. Scores represent an AI model's assessment of automation potential and should be treated as directional estimates.

---

## 7. File Structure

```
ai-jobs-ng/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── treemap.js        # D3.js treemap rendering
│   ├── search.js          # Fuzzy search + autocomplete
│   ├── panel.js           # Rationale panel (side/drawer)
│   └── share.js           # Share functionality + URL fragments
├── data/
│   └── jobs.json          # The complete dataset
├── images/
│   ├── og-default.png     # Default OG image
│   └── og/                # Per-job OG images (top 30-50)
├── scripts/
│   ├── score-jobs.js      # One-time: Claude API batch scoring
│   ├── generate-og.js     # One-time: Generate OG images
│   └── occupations.json   # Raw occupation list before scoring
├── docs/
│   └── plans/
│       └── 2026-03-15-ai-jobs-ng-design.md
├── design-decisions/
└── netlify.toml
```

---

## 8. Non-Goals (YAGNI)

- No user accounts or saved preferences
- No comparison tool ("compare your job vs another")
- No historical data or trend tracking
- No API — it's a static site
- No multi-language support (English only for v1)
- No dynamic OG images for all 250+ jobs (top 30-50 only)
- No backend or database

---

## 9. Design Council Decisions

### Color Palette — 2026-03-15
- **Decision:** Navy → amber → coral gradient instead of green/yellow/red
- **Championed by:** Mara — creates distinct visual identity for virality
- **Agreed by:** Kael (intentional > default), Tunde (readable, accessible)

### Rationale Panel — 2026-03-15
- **Decision:** Side panel (desktop) / bottom drawer (mobile), treemap always visible
- **Championed by:** Kael — the map is the anchor, never hide it
- **Agreed by:** Mara (warm conversational tone in panel), Tunde (works on mobile)

### Search with Aliases — 2026-03-15
- **Decision:** Fuzzy search with Nigerian alias mapping, prominent placement
- **Championed by:** Tunde — make-or-break for the target audience
- **Agreed by:** Kael (one clean component), Mara (discovery moment)

### Nigeria-Unique Filter — 2026-03-15
- **Decision:** Single toggle button, highlights unique cells in treemap
- **Championed by:** Tunde (compromise proposal)
- **Agreed by:** Kael (no new UI components), Mara (preserves discovery)

### OG Images — 2026-03-15
- **Decision:** Pre-generate for top 30-50 jobs, generic fallback for rest
- **Championed by:** Tunde — practical compromise between ideal and shippable
- **Trade-off:** Mara conceded dynamic OG for all jobs to prioritize shipping speed

**Confidence:** HIGH — clean consensus across all three personas
