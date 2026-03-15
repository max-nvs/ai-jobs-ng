# Design Council Decision — Full Page Design

**Screen:** AI Exposure of the Nigerian Job Market
**Date:** 2026-03-15
**Version:** v1
**Confidence:** HIGH

## Agreed Changes

1. **Color palette: navy → amber → coral** (`#0E2A47` → `#C9A227` → `#D4553A`) instead of green/yellow/red — Mara championed, creates distinct visual identity for virality
2. **Rationale panel: bottom drawer (mobile) / side panel 320px (desktop)** — Kael championed, treemap always visible
3. **Fuzzy search with Nigerian aliases** — Tunde championed, non-negotiable for target audience
4. **"Nigeria-unique jobs" filter toggle** — Tunde proposed as compromise, single button, no new components
5. **Conversational rationale tone** — Mara championed, fits non-academic framing
6. **Pre-generated OG images for top 30-50 jobs** — Tunde's compromise, generic fallback for rest

## Trade-off

Dynamic OG images for all 250+ jobs sacrificed for shipping speed (Mara conceded). Can be added post-launch if project gains traction.

## Implementation Spec

| Property | Value |
|----------|-------|
| Color scale | `#0E2A47` (0) → `#1A4A6E` (2-3) → `#C9A227` (4-6) → `#D4553A` (7-8) → `#B22222` (9-10) |
| Rationale panel | Bottom drawer mobile (<768px), right side panel desktop (≥768px, 320px wide) |
| Search | Above treemap, fuzzy match with alias map, autocomplete dropdown |
| Nigeria filter | Toggle button near search, highlights unique cells, dims others |
| Typography | Inter 700 48px/32px title, -0.02em letter-spacing on headings |
| OG images | 1200x630px, pre-generated top 30-50, job title + score + color + rationale excerpt |
