# AI Jobs Nigeria — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build and deploy a single-page interactive treemap showing AI exposure scores for 250+ Nigerian occupations.

**Architecture:** Static HTML/CSS/JS site. Data generated once via Claude API batch scoring, baked into a JSON file. D3.js treemap visualization with fuzzy search, rationale panel, and share functionality. Deployed to Netlify.

**Tech Stack:** HTML, CSS, vanilla JS, D3.js v7, Fuse.js (fuzzy search), Netlify

---

## Task 1: Project Scaffold + Netlify Config

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `netlify.toml`
- Create: `package.json`

**Step 1: Create package.json**

```json
{
  "name": "ai-jobs-ng",
  "version": "1.0.0",
  "description": "AI Exposure of the Nigerian Job Market",
  "private": true,
  "scripts": {
    "score": "node scripts/score-jobs.js",
    "og": "node scripts/generate-og.js"
  }
}
```

**Step 2: Create netlify.toml**

```toml
[build]
  publish = "."

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"

[[headers]]
  for = "/data/*"
  [headers.values]
    Cache-Control = "public, max-age=3600"
```

**Step 3: Create index.html skeleton**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Exposure of the Nigerian Job Market</title>
  <meta name="description" content="How exposed is your job to AI? 250+ Nigerian occupations scored 0-10 for AI replacement risk.">

  <!-- Open Graph -->
  <meta property="og:title" content="AI Exposure of the Nigerian Job Market">
  <meta property="og:description" content="How exposed is your job to AI? 250+ Nigerian occupations scored.">
  <meta property="og:image" content="/images/og-default.png">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary_large_image">

  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  <header id="header">
    <h1>AI Exposure of the Nigerian Job Market</h1>
    <p class="tagline">How exposed is your job to AI? <span id="total-jobs">0</span> Nigerian occupations scored.</p>
    <div class="stats" id="stats"></div>
  </header>

  <section id="controls">
    <div class="search-wrapper">
      <input type="text" id="search" placeholder="Search for your job..." autocomplete="off">
      <div id="autocomplete" class="autocomplete-dropdown"></div>
    </div>
    <button id="nigeria-toggle" class="toggle-btn">Show Nigeria-unique jobs</button>
  </section>

  <main>
    <div id="treemap-container" class="viz-container"></div>
    <div id="list-container" class="viz-container mobile-only"></div>
  </main>

  <aside id="panel" class="rationale-panel">
    <button id="panel-close" class="panel-close">&times;</button>
    <div id="panel-content"></div>
  </aside>

  <footer id="footer">
    <div class="methodology">
      <h3>Methodology</h3>
      <p>250+ Nigerian occupations scored for AI exposure on a 0–10 scale using Claude (Anthropic) with a structured rubric. Employment estimates based on Nigeria's National Bureau of Statistics sector data. Occupation list adapted from the U.S. Bureau of Labor Statistics with Nigeria-specific additions covering formal and informal sectors.</p>
      <p><strong>Inspiration:</strong> <a href="https://karpathy.ai/jobs/" target="_blank" rel="noopener">Andrej Karpathy's AI Exposure of the US Job Market</a></p>
      <p class="disclaimer">This is an AI-powered analysis, not academic research. Scores represent an AI model's assessment of automation potential and should be treated as directional estimates.</p>
    </div>
    <div class="attribution">
      <p>Built by <a href="https://ayobami.dev" target="_blank" rel="noopener">Ayobami</a></p>
    </div>
    <div class="share-buttons" id="share-buttons"></div>
  </footer>

  <script src="https://d3js.org/d3.v7.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/fuse.js@7.0.0"></script>
  <script src="/js/colors.js"></script>
  <script src="/js/treemap.js"></script>
  <script src="/js/search.js"></script>
  <script src="/js/panel.js"></script>
  <script src="/js/share.js"></script>
  <script src="/js/app.js"></script>
</body>
</html>
```

**Step 4: Create empty style.css with reset and variables**

```css
/* css/style.css */

:root {
  --color-safe: #0E2A47;
  --color-low: #1A4A6E;
  --color-moderate: #C9A227;
  --color-high: #D4553A;
  --color-max: #B22222;
  --color-bg: #0A0A0A;
  --color-surface: #141414;
  --color-text: #F4F6F8;
  --color-text-muted: #9CA3AF;
  --font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --panel-width: 320px;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
}

body {
  font-family: var(--font-family);
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.5;
  min-height: 100vh;
}
```

**Step 5: Commit**

```bash
git add package.json netlify.toml index.html css/style.css
git commit -m "scaffold: project skeleton with HTML, CSS reset, and Netlify config"
```

---

## Task 2: Build the Occupation List

**Files:**
- Create: `scripts/occupations.json`

**Step 1: Build the raw occupation list**

Create `scripts/occupations.json` with 250-300 occupations. Each entry needs:

```json
{
  "title": "POS Agent",
  "description": "Operates a point-of-sale terminal to process cash deposits, withdrawals, and transfers for customers. Common in Nigerian neighborhoods as an alternative to bank branches.",
  "sector": "Financial Services",
  "employment_estimate": 1200000,
  "nigeria_unique": true,
  "aliases": ["POS operator", "mobile money agent"]
}
```

**Sectors to cover (with approximate Nigerian employment):**
- Agriculture & Farming
- Construction & Trades
- Education
- Financial Services
- Food & Hospitality
- Government & Public Service
- Healthcare
- Information Technology
- Legal Services
- Manufacturing
- Media & Entertainment
- Mining & Oil/Gas
- Real Estate
- Retail & Commerce
- Security
- Telecommunications
- Transportation
- Utilities & Energy

**Nigeria-specific jobs to include (not exhaustive):**
- POS agent, market trader, suya seller, pepper grinder, sachet water producer
- Okada rider, danfo driver, keke napep driver, vulcanizer
- Roadside mechanic, generator technician, agbero (tout), borehole driller
- NYSC corp member, bank teller, oil rig worker, telecom tower technician
- Nollywood actor/actress, juju/traditional healer, herbalist
- Betting shop operator, crypto P2P trader, solar installer, fintech agent
- Tailor/fashion designer, barber/hairstylist, pure water vendor
- Security guard (neighborhood), house help/nanny, laundry person (washer)

**Universal jobs adapted from BLS (keep ~200):**
- Software Developer, Data Analyst, Accountant, Lawyer, Doctor, Nurse, Teacher, etc.
- Adjust descriptions to Nigerian context where relevant

**Step 2: Validate occupation count and sector distribution**

Run a quick count:
```bash
node -e "const d = require('./scripts/occupations.json'); console.log('Total:', d.length); const s = {}; d.forEach(j => s[j.sector] = (s[j.sector]||0)+1); console.log(s);"
```

Expected: 250-300 occupations across 15+ sectors, with at least 50 Nigeria-unique jobs.

**Step 3: Commit**

```bash
git add scripts/occupations.json
git commit -m "data: add 250+ Nigerian occupation list with descriptions and metadata"
```

---

## Task 3: LLM Scoring Script

**Files:**
- Create: `scripts/score-jobs.js`

**Step 1: Write the scoring script**

```javascript
// scripts/score-jobs.js
// One-time batch script: sends each occupation to Claude API for AI exposure scoring
// Usage: ANTHROPIC_API_KEY=sk-... node scripts/score-jobs.js

import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const client = new Anthropic();

const SCORING_PROMPT = `You are an AI labor economist analyzing how exposed a specific occupation is to AI automation.

Score this occupation on a scale of 0-10 for AI exposure:
- 0-1: Entirely physical, no digitizable core task
- 2-3: Primarily physical with minor digital-adjacent tasks
- 4-5: Mix of physical and information tasks
- 6-7: Primarily information work, some tasks already automatable
- 8-9: Almost entirely digital/information work, high automation potential
- 10: Fully automatable by current AI capabilities

Consider the occupation AS PRACTICED IN NIGERIA specifically. Consider:
- The typical tools and technology available
- The level of digitization in that sector in Nigeria
- Whether the physical/social/trust component is essential

Respond with ONLY valid JSON, no markdown:
{
  "score": <number 0-10>,
  "rationale": "<2-3 conversational sentences explaining why. Write as if explaining to a friend, not a report.>"
}`;

async function scoreJob(job) {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Occupation: ${job.title}\nDescription: ${job.description}\nSector: ${job.sector}`,
      },
    ],
    system: SCORING_PROMPT,
  });

  const text = message.content[0].text;
  return JSON.parse(text);
}

async function main() {
  const occupationsPath = join(__dirname, "occupations.json");
  const outputPath = join(__dirname, "..", "data", "jobs.json");

  const occupations = JSON.parse(readFileSync(occupationsPath, "utf-8"));
  const results = [];
  const errors = [];

  console.log(`Scoring ${occupations.length} occupations...`);

  for (let i = 0; i < occupations.length; i++) {
    const job = occupations[i];
    try {
      const { score, rationale } = await scoreJob(job);
      results.push({
        id: job.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/, ""),
        title: job.title,
        score,
        rationale,
        sector: job.sector,
        employment_estimate: job.employment_estimate,
        nigeria_unique: job.nigeria_unique || false,
        aliases: job.aliases || [],
      });
      console.log(`[${i + 1}/${occupations.length}] ${job.title}: ${score}/10`);
    } catch (err) {
      console.error(`[ERROR] ${job.title}: ${err.message}`);
      errors.push({ title: job.title, error: err.message });
    }

    // Rate limiting: small delay between requests
    if (i < occupations.length - 1) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nDone. ${results.length} scored, ${errors.length} errors.`);
  console.log(`Output: ${outputPath}`);

  if (errors.length > 0) {
    console.log("\nErrors:");
    errors.forEach((e) => console.log(`  - ${e.title}: ${e.error}`));
  }

  // Print summary stats
  const avg = (results.reduce((s, j) => s + j.score, 0) / results.length).toFixed(1);
  const highRisk = results.filter((j) => j.score >= 7).length;
  const lowRisk = results.filter((j) => j.score <= 3).length;
  console.log(`\nAverage score: ${avg}`);
  console.log(`High risk (7+): ${highRisk} (${((highRisk / results.length) * 100).toFixed(0)}%)`);
  console.log(`Low risk (0-3): ${lowRisk} (${((lowRisk / results.length) * 100).toFixed(0)}%)`);
}

main();
```

**Step 2: Add Anthropic SDK dependency**

```bash
npm install @anthropic-ai/sdk
```

**Step 3: Update package.json type to module**

Add `"type": "module"` to package.json for ES module imports.

**Step 4: Create data directory**

```bash
mkdir -p data
```

**Step 5: Test with 3 sample occupations**

Create a temporary test file with 3 jobs and run:
```bash
ANTHROPIC_API_KEY=sk-... node scripts/score-jobs.js
```

Expected: 3 entries in `data/jobs.json` with scores and rationales.

**Step 6: Commit**

```bash
git add scripts/score-jobs.js package.json package-lock.json
git commit -m "feat: add LLM scoring script using Claude API"
```

---

## Task 4: Run Full Scoring Batch

**Step 1: Run the full scoring**

```bash
mkdir -p data
ANTHROPIC_API_KEY=sk-... node scripts/score-jobs.js
```

Expected: 250+ entries in `data/jobs.json`. Takes ~5-10 minutes with rate limiting.

**Step 2: Review outliers**

Manually scan `data/jobs.json` for scores that look wrong:
- Any physical job scoring above 5?
- Any pure information job scoring below 5?
- Any rationale that doesn't make sense?

Fix any outliers by adjusting the occupation description and re-running just that job, or manually editing the JSON.

**Step 3: Commit the dataset**

```bash
git add data/jobs.json
git commit -m "data: add scored dataset for 250+ Nigerian occupations"
```

---

## Task 5: Color Scale Utility

**Files:**
- Create: `js/colors.js`

**Step 1: Write the color interpolation module**

```javascript
// js/colors.js
// Navy → Amber → Coral gradient mapped to 0-10 scores

const COLOR_STOPS = [
  { score: 0, color: [14, 42, 71] },    // #0E2A47 navy
  { score: 3, color: [26, 74, 110] },   // #1A4A6E blue
  { score: 5, color: [201, 162, 39] },  // #C9A227 amber
  { score: 7, color: [212, 85, 58] },   // #D4553A coral
  { score: 10, color: [178, 34, 34] },  // #B22222 deep red
];

function getScoreColor(score) {
  const clamped = Math.max(0, Math.min(10, score));

  let lower = COLOR_STOPS[0];
  let upper = COLOR_STOPS[COLOR_STOPS.length - 1];

  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    if (clamped >= COLOR_STOPS[i].score && clamped <= COLOR_STOPS[i + 1].score) {
      lower = COLOR_STOPS[i];
      upper = COLOR_STOPS[i + 1];
      break;
    }
  }

  const t = (clamped - lower.score) / (upper.score - lower.score);
  const r = Math.round(lower.color[0] + t * (upper.color[0] - lower.color[0]));
  const g = Math.round(lower.color[1] + t * (upper.color[1] - lower.color[1]));
  const b = Math.round(lower.color[2] + t * (upper.color[2] - lower.color[2]));

  return `rgb(${r}, ${g}, ${b})`;
}

function getScoreLabel(score) {
  if (score <= 1) return "Very Safe";
  if (score <= 3) return "Low Risk";
  if (score <= 5) return "Moderate";
  if (score <= 7) return "High Risk";
  if (score <= 9) return "Very High Risk";
  return "Maximum Exposure";
}
```

**Step 2: Verify colors render correctly**

Open browser console and test:
```javascript
console.log(getScoreColor(0));  // ~rgb(14, 42, 71)
console.log(getScoreColor(5));  // ~rgb(201, 162, 39)
console.log(getScoreColor(10)); // ~rgb(178, 34, 34)
```

**Step 3: Commit**

```bash
git add js/colors.js
git commit -m "feat: add color scale utility for score-to-color mapping"
```

---

## Task 6: D3.js Treemap Visualization

**Files:**
- Create: `js/treemap.js`

**Step 1: Write the treemap renderer**

```javascript
// js/treemap.js
// D3.js treemap visualization — size = employment, color = AI exposure score

function renderTreemap(data, container) {
  const el = document.getElementById(container);
  el.innerHTML = "";

  const width = el.clientWidth;
  const height = Math.max(500, window.innerHeight * 0.6);

  // Group data by sector for hierarchical treemap
  const sectors = {};
  data.forEach((job) => {
    if (!sectors[job.sector]) sectors[job.sector] = [];
    sectors[job.sector].push(job);
  });

  const hierarchyData = {
    name: "root",
    children: Object.entries(sectors).map(([sector, jobs]) => ({
      name: sector,
      children: jobs.map((job) => ({
        name: job.title,
        value: job.employment_estimate,
        ...job,
      })),
    })),
  };

  const root = d3
    .hierarchy(hierarchyData)
    .sum((d) => d.value || 0)
    .sort((a, b) => b.value - a.value);

  d3.treemap()
    .size([width, height])
    .paddingOuter(3)
    .paddingTop(20)
    .paddingInner(1)
    .round(true)(root);

  const svg = d3
    .select(`#${container}`)
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`);

  // Sector groups
  const sectorGroups = svg
    .selectAll("g.sector")
    .data(root.children)
    .join("g")
    .attr("class", "sector");

  // Sector labels
  sectorGroups
    .append("text")
    .attr("x", (d) => d.x0 + 4)
    .attr("y", (d) => d.y0 + 14)
    .text((d) => d.data.name)
    .attr("class", "sector-label")
    .style("font-size", "11px")
    .style("font-weight", "600")
    .style("fill", "#9CA3AF")
    .style("pointer-events", "none");

  // Job cells
  const leaves = svg
    .selectAll("g.leaf")
    .data(root.leaves())
    .join("g")
    .attr("class", "leaf")
    .attr("transform", (d) => `translate(${d.x0},${d.y0})`)
    .style("cursor", "pointer");

  leaves
    .append("rect")
    .attr("width", (d) => Math.max(0, d.x1 - d.x0))
    .attr("height", (d) => Math.max(0, d.y1 - d.y0))
    .attr("fill", (d) => getScoreColor(d.data.score))
    .attr("rx", 2)
    .attr("data-job-id", (d) => d.data.id)
    .on("click", (event, d) => {
      openPanel(d.data);
      highlightJob(d.data.id);
    })
    .on("mouseenter", (event, d) => showTooltip(event, d.data))
    .on("mouseleave", hideTooltip);

  // Job title text (only if cell is big enough)
  leaves
    .append("text")
    .attr("x", 4)
    .attr("y", 14)
    .text((d) => {
      const cellWidth = d.x1 - d.x0;
      const cellHeight = d.y1 - d.y0;
      if (cellWidth < 60 || cellHeight < 20) return "";
      const maxChars = Math.floor(cellWidth / 7);
      return d.data.title.length > maxChars
        ? d.data.title.slice(0, maxChars - 1) + "…"
        : d.data.title;
    })
    .style("font-size", "11px")
    .style("font-weight", "600")
    .style("fill", (d) => (d.data.score >= 5 ? "#fff" : "#E5E7EB"))
    .style("pointer-events", "none");

  // Score badge (only on larger cells)
  leaves
    .append("text")
    .attr("x", 4)
    .attr("y", 28)
    .text((d) => {
      const cellWidth = d.x1 - d.x0;
      const cellHeight = d.y1 - d.y0;
      if (cellWidth < 40 || cellHeight < 35) return "";
      return `${d.data.score}/10`;
    })
    .style("font-size", "10px")
    .style("fill", (d) => (d.data.score >= 5 ? "rgba(255,255,255,0.7)" : "rgba(229,231,235,0.7)"))
    .style("pointer-events", "none");

  return svg;
}

// Tooltip
let tooltipEl = null;

function showTooltip(event, job) {
  if (!tooltipEl) {
    tooltipEl = document.createElement("div");
    tooltipEl.className = "tooltip";
    document.body.appendChild(tooltipEl);
  }
  tooltipEl.innerHTML = `
    <strong>${job.title}</strong>
    <span class="tooltip-score" style="color: ${getScoreColor(job.score)}">${job.score}/10</span>
    <span class="tooltip-label">${getScoreLabel(job.score)}</span>
  `;
  tooltipEl.style.display = "block";
  tooltipEl.style.left = event.pageX + 12 + "px";
  tooltipEl.style.top = event.pageY - 10 + "px";
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.style.display = "none";
}

function highlightJob(jobId) {
  d3.selectAll(".leaf rect")
    .style("opacity", (d) => (d.data.id === jobId ? 1 : 0.3))
    .style("transition", "opacity 0.2s");
}

function clearHighlight() {
  d3.selectAll(".leaf rect").style("opacity", 1);
}

function highlightNigeriaUnique(active) {
  d3.selectAll(".leaf rect")
    .style("opacity", (d) => {
      if (!active) return 1;
      return d.data.nigeria_unique ? 1 : 0.15;
    })
    .style("transition", "opacity 0.2s");
}
```

**Step 2: Test treemap renders with sample data**

Open `index.html` in browser with a small test dataset in `data/jobs.json`. Verify:
- Treemap renders without errors
- Cells are colored by score
- Hover shows tooltip
- Click triggers (panel not built yet, but no JS error)

**Step 3: Commit**

```bash
git add js/treemap.js
git commit -m "feat: add D3.js treemap visualization with tooltips and highlighting"
```

---

## Task 7: Rationale Panel (Side Panel + Bottom Drawer)

**Files:**
- Create: `js/panel.js`

**Step 1: Write the panel module**

```javascript
// js/panel.js
// Desktop: right side panel. Mobile: bottom drawer.

function openPanel(job) {
  const panel = document.getElementById("panel");
  const content = document.getElementById("panel-content");

  content.innerHTML = `
    <div class="panel-header">
      <h2 class="panel-title">${job.title}</h2>
      ${job.nigeria_unique ? '<span class="badge badge-ng">Nigeria-unique</span>' : ""}
    </div>
    <div class="panel-score">
      <span class="score-number" style="color: ${getScoreColor(job.score)}">${job.score}</span>
      <span class="score-out-of">/10</span>
      <span class="score-label">${getScoreLabel(job.score)}</span>
    </div>
    <div class="panel-meta">
      <span class="panel-sector">${job.sector}</span>
      <span class="panel-employment">${formatEmployment(job.employment_estimate)} estimated workers</span>
    </div>
    <div class="panel-rationale">
      <p>${job.rationale}</p>
    </div>
    <div class="panel-share">
      <button onclick="shareJob('${job.id}', '${job.title}', ${job.score})" class="share-btn">
        Share this result
      </button>
    </div>
  `;

  panel.classList.add("open");

  // Update URL hash
  window.history.replaceState(null, "", `#${job.id}`);
}

function closePanel() {
  const panel = document.getElementById("panel");
  panel.classList.remove("open");
  clearHighlight();
  window.history.replaceState(null, "", window.location.pathname);
}

function formatEmployment(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(0) + "K";
  return num.toString();
}

// Close panel on button click
document.getElementById("panel-close").addEventListener("click", closePanel);

// Close panel on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePanel();
});
```

**Step 2: Add panel CSS to style.css**

Add the panel styles including desktop side panel (320px, right edge), mobile bottom drawer (full width, max 60vh height), slide-in animations.

**Step 3: Test panel opens/closes on desktop and mobile**

- Desktop: click job → panel slides in from right, treemap visible
- Mobile: click job → drawer slides up from bottom
- Escape key closes panel
- Close button works

**Step 4: Commit**

```bash
git add js/panel.js css/style.css
git commit -m "feat: add rationale panel with desktop side panel and mobile drawer"
```

---

## Task 8: Fuzzy Search with Autocomplete

**Files:**
- Create: `js/search.js`

**Step 1: Write the search module using Fuse.js**

```javascript
// js/search.js
// Fuzzy search with Nigerian alias support using Fuse.js

let fuseInstance = null;

function initSearch(data) {
  // Build searchable entries with aliases expanded
  const searchEntries = [];
  data.forEach((job) => {
    searchEntries.push({
      ...job,
      searchText: job.title,
    });
    if (job.aliases) {
      job.aliases.forEach((alias) => {
        searchEntries.push({
          ...job,
          searchText: alias,
        });
      });
    }
  });

  fuseInstance = new Fuse(searchEntries, {
    keys: ["searchText", "title", "sector"],
    threshold: 0.4,
    includeScore: true,
  });

  const input = document.getElementById("search");
  const dropdown = document.getElementById("autocomplete");

  input.addEventListener("input", (e) => {
    const query = e.target.value.trim();
    if (query.length < 2) {
      dropdown.style.display = "none";
      return;
    }

    const results = fuseInstance.search(query).slice(0, 8);

    // Deduplicate by job id
    const seen = new Set();
    const unique = results.filter((r) => {
      if (seen.has(r.item.id)) return false;
      seen.add(r.item.id);
      return true;
    });

    if (unique.length === 0) {
      dropdown.style.display = "none";
      return;
    }

    dropdown.innerHTML = unique
      .map(
        (r) => `
      <div class="autocomplete-item" data-job-id="${r.item.id}">
        <span class="ac-title">${r.item.title}</span>
        <span class="ac-score" style="color: ${getScoreColor(r.item.score)}">${r.item.score}/10</span>
        <span class="ac-sector">${r.item.sector}</span>
      </div>
    `
      )
      .join("");

    dropdown.style.display = "block";

    // Click handlers for autocomplete items
    dropdown.querySelectorAll(".autocomplete-item").forEach((item) => {
      item.addEventListener("click", () => {
        const jobId = item.dataset.jobId;
        const job = data.find((j) => j.id === jobId);
        if (job) {
          openPanel(job);
          highlightJob(jobId);
          input.value = job.title;
          dropdown.style.display = "none";

          // Scroll to job in treemap
          const rect = document.querySelector(`rect[data-job-id="${jobId}"]`);
          if (rect) rect.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#controls")) {
      dropdown.style.display = "none";
    }
  });
}
```

**Step 2: Add autocomplete CSS**

Add dropdown styling: absolute positioned below search input, shadow, rounded corners, hover states.

**Step 3: Test search**

- Type "banker" → shows Bank Teller, Financial Manager
- Type "driver" → shows Danfo Driver, Okada Rider, Taxi Driver, etc.
- Click result → panel opens, treemap highlights

**Step 4: Commit**

```bash
git add js/search.js css/style.css
git commit -m "feat: add fuzzy search with Nigerian alias support and autocomplete"
```

---

## Task 9: Share Functionality

**Files:**
- Create: `js/share.js`

**Step 1: Write the share module**

```javascript
// js/share.js
// Share buttons + URL fragment handling

function shareJob(jobId, title, score) {
  const url = `${window.location.origin}${window.location.pathname}#${jobId}`;
  const text = `My job as a ${title} scores ${score}/10 on AI exposure. How about yours?`;

  // Try native share API first (mobile)
  if (navigator.share) {
    navigator.share({ title: "AI Jobs Nigeria", text, url }).catch(() => {});
    return;
  }

  // Fallback: copy to clipboard
  navigator.clipboard.writeText(`${text} ${url}`).then(() => {
    showShareToast("Link copied!");
  });
}

function shareTwitter(jobId, title, score) {
  const url = `${window.location.origin}${window.location.pathname}#${jobId}`;
  const text = `My job as a ${title} scores ${score}/10 on AI exposure. How about yours?`;
  window.open(
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    "_blank"
  );
}

function shareLinkedIn(url) {
  window.open(
    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    "_blank"
  );
}

function showShareToast(message) {
  const toast = document.createElement("div");
  toast.className = "share-toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

// Handle URL fragment on page load
function handleHashNavigation(data) {
  const hash = window.location.hash.slice(1);
  if (!hash) return;

  const job = data.find((j) => j.id === hash);
  if (job) {
    setTimeout(() => {
      openPanel(job);
      highlightJob(job.id);
    }, 500); // Wait for treemap to render
  }
}

// Render footer share buttons
function renderShareButtons() {
  const container = document.getElementById("share-buttons");
  const url = window.location.href.split("#")[0];

  container.innerHTML = `
    <button onclick="shareTwitter(null, 'Nigerian jobs', null)" class="share-btn share-twitter">Share on Twitter/X</button>
    <button onclick="shareLinkedIn('${url}')" class="share-btn share-linkedin">Share on LinkedIn</button>
    <button onclick="navigator.clipboard.writeText('${url}').then(() => showShareToast('Link copied!'))" class="share-btn share-copy">Copy Link</button>
  `;
}
```

**Step 2: Commit**

```bash
git add js/share.js
git commit -m "feat: add share functionality with URL fragments and social buttons"
```

---

## Task 10: Main App + Mobile List View

**Files:**
- Create: `js/app.js`

**Step 1: Write the main app orchestrator**

```javascript
// js/app.js
// Main entry point — loads data, renders views, wires everything together

async function init() {
  const response = await fetch("/data/jobs.json");
  const data = await response.json();

  // Render summary stats
  renderStats(data);

  // Render treemap (desktop) or list (mobile)
  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    document.getElementById("treemap-container").style.display = "none";
    renderListView(data);
  } else {
    document.getElementById("list-container").style.display = "none";
    renderTreemap(data, "treemap-container");
  }

  // Initialize search
  initSearch(data);

  // Nigeria-unique toggle
  let nigeriaToggleActive = false;
  document.getElementById("nigeria-toggle").addEventListener("click", (e) => {
    nigeriaToggleActive = !nigeriaToggleActive;
    e.target.classList.toggle("active", nigeriaToggleActive);
    e.target.textContent = nigeriaToggleActive ? "Show all jobs" : "Show Nigeria-unique jobs";

    if (isMobile) {
      renderListView(data, nigeriaToggleActive);
    } else {
      highlightNigeriaUnique(nigeriaToggleActive);
    }
  });

  // Handle resize
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nowMobile = window.innerWidth < 768;
      if (nowMobile !== isMobile) {
        location.reload(); // Simple approach — reload on breakpoint cross
      }
    }, 250);
  });

  // Footer share buttons
  renderShareButtons();

  // Handle deep link from URL hash
  handleHashNavigation(data);

  // Update total jobs count
  document.getElementById("total-jobs").textContent = data.length;
}

function renderStats(data) {
  const avg = (data.reduce((s, j) => s + j.score, 0) / data.length).toFixed(1);
  const highRisk = data.filter((j) => j.score >= 7).length;
  const lowRisk = data.filter((j) => j.score <= 3).length;
  const highPct = ((highRisk / data.length) * 100).toFixed(0);
  const lowPct = ((lowRisk / data.length) * 100).toFixed(0);

  document.getElementById("stats").innerHTML = `
    <div class="stat">
      <span class="stat-number">${avg}</span>
      <span class="stat-label">Avg Score</span>
    </div>
    <div class="stat">
      <span class="stat-number">${data.length}</span>
      <span class="stat-label">Jobs Scored</span>
    </div>
    <div class="stat">
      <span class="stat-number" style="color: var(--color-high)">${highPct}%</span>
      <span class="stat-label">High Risk (7+)</span>
    </div>
    <div class="stat">
      <span class="stat-number" style="color: var(--color-safe)">${lowPct}%</span>
      <span class="stat-label">Low Risk (0-3)</span>
    </div>
  `;
}

function renderListView(data, nigeriaOnly = false) {
  const container = document.getElementById("list-container");
  let filtered = nigeriaOnly ? data.filter((j) => j.nigeria_unique) : data;
  filtered = filtered.sort((a, b) => b.score - a.score);

  container.innerHTML = `
    <div class="list-sort">
      <button class="sort-btn active" data-sort="score-desc">Highest risk first</button>
      <button class="sort-btn" data-sort="score-asc">Lowest risk first</button>
    </div>
    <div class="job-list">
      ${filtered
        .map(
          (job) => `
        <div class="job-card" data-job-id="${job.id}">
          <div class="job-card-header">
            <span class="job-card-title">${job.title}</span>
            ${job.nigeria_unique ? '<span class="badge badge-ng-sm">NG</span>' : ""}
            <span class="job-card-score" style="color: ${getScoreColor(job.score)}">${job.score}/10</span>
          </div>
          <div class="job-card-bar">
            <div class="job-card-bar-fill" style="width: ${job.score * 10}%; background: ${getScoreColor(job.score)}"></div>
          </div>
          <div class="job-card-meta">${job.sector}</div>
          <div class="job-card-rationale hidden">
            <p>${job.rationale}</p>
            <button onclick="shareJob('${job.id}', '${job.title}', ${job.score})" class="share-btn-sm">Share</button>
          </div>
        </div>
      `
        )
        .join("")}
    </div>
  `;

  // Toggle rationale on card click
  container.querySelectorAll(".job-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.querySelector(".job-card-rationale").classList.toggle("hidden");
    });
  });

  // Sort buttons
  container.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".sort-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const sort = btn.dataset.sort;
      if (sort === "score-asc") {
        renderListView(
          data.sort((a, b) => a.score - b.score),
          nigeriaOnly
        );
      } else {
        renderListView(
          data.sort((a, b) => b.score - a.score),
          nigeriaOnly
        );
      }
    });
  });
}

// Boot
init();
```

**Step 2: Commit**

```bash
git add js/app.js
git commit -m "feat: add main app with stats, mobile list view, and Nigeria-unique toggle"
```

---

## Task 11: Complete CSS Styling

**Files:**
- Modify: `css/style.css`

**Step 1: Write the full stylesheet**

Complete all styles for:
- Header with stats row (flexbox, responsive)
- Search bar + autocomplete dropdown
- Toggle button (active/inactive states)
- Treemap container
- Tooltip (absolute positioned, dark background, rounded)
- Rationale panel — desktop side panel (position: fixed, right: 0, transition: transform) and mobile bottom drawer (position: fixed, bottom: 0)
- Mobile list view — job cards with score bar, expand/collapse
- Footer with methodology and share buttons
- Share toast notification
- Responsive breakpoints at 768px
- `.mobile-only` hidden on desktop, `.desktop-only` hidden on mobile

Key values from design spec:
- Background: `#0A0A0A`
- Text: `#F4F6F8`
- Muted text: `#9CA3AF`
- Surface: `#141414`
- Panel width: 320px (desktop)
- Title: Inter 700, 48px/32px, letter-spacing -0.02em
- Stats: Inter 700, 36px/28px
- Body: Inter 400, 16px

**Step 2: Test responsive behavior**

- Desktop: treemap visible, search works, panel slides from right
- Mobile (<768px): list view visible, treemap hidden, panel is bottom drawer
- All interactive elements have hover/active states

**Step 3: Commit**

```bash
git add css/style.css
git commit -m "style: complete responsive CSS with dark theme and all component styles"
```

---

## Task 12: OG Image Generation Script

**Files:**
- Create: `scripts/generate-og.js`

**Step 1: Write OG image generator**

Use `canvas` (node-canvas) package to generate 1200x630 OG images:
- Default image: title + tagline + treemap-style colored dots pattern
- Per-job images (top 30-50 by employment): job title (large), score number (colored), one-line rationale excerpt

```bash
npm install canvas
```

```javascript
// scripts/generate-og.js
import { createCanvas, registerFont } from "canvas";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
// ... generate images to images/og/ directory
```

**Step 2: Run generation**

```bash
mkdir -p images/og
node scripts/generate-og.js
```

**Step 3: Create a simple default OG image**

If node-canvas is too complex for the timeline, create a single default OG image manually (e.g., in Figma or a simple HTML-to-PNG tool) and skip per-job OG images for v1. This is a post-launch enhancement.

**Step 4: Commit**

```bash
git add scripts/generate-og.js images/
git commit -m "feat: add OG image generation for social sharing"
```

---

## Task 13: Final Polish + Deploy

**Step 1: Test all interactions end-to-end**

Open `index.html` locally (use `npx serve .` or similar):
- Treemap renders with correct colors
- Search finds jobs by name and alias
- Panel opens/closes correctly
- Nigeria-unique toggle works
- Mobile list view works
- URL hash navigation works
- Share buttons work

**Step 2: Fix any visual or functional issues**

Address anything broken during testing.

**Step 3: Deploy to Netlify**

```bash
# If not already connected:
npx netlify-cli login
npx netlify-cli init
npx netlify-cli deploy --prod
```

**Step 4: Test deployed URL**

- Load the live URL
- Test on mobile (real device or Chrome DevTools)
- Test sharing a job on Twitter (check OG preview)
- Test deep link with hash fragment

**Step 5: Final commit**

```bash
git add -A
git commit -m "polish: final fixes and deploy configuration"
```

---

## Task Summary

| Task | Description | Estimated Time |
|------|-------------|----------------|
| 1 | Project scaffold + Netlify config | 15 min |
| 2 | Build occupation list (250-300 jobs) | 3-4 hours |
| 3 | LLM scoring script | 30 min |
| 4 | Run full scoring batch | 30 min |
| 5 | Color scale utility | 15 min |
| 6 | D3.js treemap visualization | 1-2 hours |
| 7 | Rationale panel | 45 min |
| 8 | Fuzzy search + autocomplete | 45 min |
| 9 | Share functionality | 30 min |
| 10 | Main app + mobile list view | 1 hour |
| 11 | Complete CSS styling | 1-2 hours |
| 12 | OG image generation | 30 min (or skip for v1) |
| 13 | Final polish + deploy | 1 hour |

**Critical path:** Task 2 (occupation list) is the longest and blocks Task 4 (scoring). Everything else can be parallelized.
