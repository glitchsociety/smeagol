# `smeagol`

Reusable Agent Skill for planning, framing, and auditing social media posts across **X, Instagram (Reels, Carousels, Feed, Stories), TikTok, YouTube Shorts, Facebook, and LinkedIn** for any brand or editorial profile.

Grounded strictly in verified primary sources (December 2026):
- **X:** `github.com/xai-org/x-algorithm` (`home-mixer/params/param.rs`, `vm-ranker/params.rs`, `xai-value-model/scoring.rs`, `home-mixer/scorers/author_cold_start.rs`, `home-mixer/filters/age_filter.rs`, `docs/BIDIRECTIONAL_BOOST_CHANGE.md`).
- **Instagram / Meta:** *Instagram Ranking Explained*, *Helping Creators Find New Audiences* (Apr 30, 2024), *Rewarding Original Creators on Instagram* (Apr 30, 2026 — originality extended to photos & carousels), *Original Content Guidelines*.
- **TikTok:** *How TikTok recommends videos #ForYou*.
- **YouTube Shorts:** *YouTube performance FAQ* and *Get started creating YouTube Shorts* (post-Mar 31, 2025 Engaged views).
- **LinkedIn:** LinkedIn Engineering *Understanding dwell time to improve LinkedIn feed ranking*.

## Layout

- `SKILL.md` — Agent Skill entrypoint (4-step workflow, platform signal summary, 6 craft laws, post-publish measurement).
- `references/platform-mechanics.md` — Verified per-platform ranking architecture, weights, and hard constraints.
- `references/myths-and-anti-patterns.md` — Debunked viral-growth myths with exact code/doc citations.
- `references/archetypes-and-profiles.md` — 5 reusable content archetypes and adaptation matrix by profile type.
- `scripts/preflight-audit.mjs` — Zero-dependency Node.js pre-publish auditor CLI.
- `test/preflight-audit.test.mjs` — Automated unit test suite (`npm test`).
- `examples/` — Sample draft payloads (`PASS`, `WARN`, and `FAIL` cases).

## Usage

```bash
npm test
node scripts/preflight-audit.mjs --input examples/ig-reel-news.json
node scripts/preflight-audit.mjs --input examples/x-monograph.json --json
node scripts/preflight-audit.mjs --input examples/linkedin-editorial.json
node scripts/preflight-audit.mjs --input examples/bad-ragebait-repost.json --strict
# Single object, array [...], or { "drafts": [...] } via --input or stdin
```
