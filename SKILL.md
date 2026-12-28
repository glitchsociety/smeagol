---
name: smeagol
description: >-
  Plan, craft, audit, and optimize social media posts across X, Instagram
  (Reels, Carousels, Feed, Stories), TikTok, YouTube Shorts, Facebook, and LinkedIn for
  any brand or editorial profile using verified platform ranking mechanics. Use
  whenever designing a post, reel, carousel, thread, hook, caption, editorial
  mix, pre-publish quality audit, or post-publish performance review.
---

# `smeagol` — Verified Multi-Platform Social Distribution Craft

Reusable operating playbook and pre-flight auditor for **any social profile** (local news, investigative media, tech/science explainers, SaaS/product brands, founder accounts). Every rule here is anchored in verified platform code and official platform documentation — never social-guru folklore.

## Hard Boundaries

1. **Respect each profile's identity and pipeline.** This skill governs *distribution mechanics, framing, hooks, signal alignment, and pre-publish auditing*. Visual tokens, typography, audio recipes, editorial bans, and publishing CLIs belong to the profile's own `DESIGN.md`, `AGENTS.md`, or production skill (e.g., the profile's own rendering/publishing CLI or brand production skill). Never override a profile's editorial or visual rules.
2. **Never mix profiles or clients.** Keep audiences, topical lanes, metrics, and swipe files strictly isolated per profile.
3. **Never apply one platform's rules blindly to another.** Always lock `platform` and `surface` first (`references/platform-mechanics.md`).
4. **Never optimize for debunked myths.** Read `references/myths-and-anti-patterns.md` before accepting any third-party "algorithm hack".

---

## Workflow (4 Steps)

### Step 1 — Lock Platform, Surface, and Primary Signal

Before writing a single line of copy or laying out Frame 1, choose the target surface and optimize for **its actual primary ranking signals** (full sourced breakdown in `references/platform-mechanics.md`):

| Platform & Surface | Primary Positive Signals (Verified) | Primary Killers / Hard Constraints |
|---|---|---|
| **X — For You** | `share_via_copy_link`, `quote`, `reply` (+ mutual-follow reply boost), `share_via_dm`, `follow_author`, `click_dwell_time` & full-read depth, `dwell_time`, `share`, `retweet` | `not_interested`, `mute_author`, `block_author`, `report`, fast scroll-past (`not_dwelled`), duplicate media/MD5 (`ContentDedup`), **48h hard `AgeFilter` cutoff** |
| **Instagram — Reels** | Watch time / completion & rewatch, **reshare / DM sends per reach**, likes/comments per reach, original audio/edit | Unoriginal reposts / aggregators (excluded from recommendations), third-party watermarks (TikTok logo), weak first 1–2s stop-rate |
| **Instagram — Feed / Carousels (`4:5`)** | Multi-slide dwell/swipes, **saves**, **DM sends**, likes/comments; slide-2 re-serve gives a second hook opportunity | **Originality rule extended to photos & carousels (Apr 30, 2026)**: unoriginal aggregator carousels are ineligible for recommendations |
| **Instagram — Stories** | Connected-audience closeness: viewing history, tap-through/hold, DM replies & reactions | Filler slides that trigger rapid tap-away or exit; Stories are connected-reach only (not an out-of-network discovery surface) |
| **TikTok — For You** | Completion rate, watch time, rewatches, shares, comments, saves; initial test batch goes directly to **non-followers** | Fast swipe-away in first 1–2s, "Not Interested" / hide, recycled watermarked clips |
| **YouTube Shorts** | **Viewed vs. Swiped Away** ("Engaged views"), Average Percentage Viewed / watch time, shares/likes/comments | Slow warm-up in seconds 0–2; no 30–90 min death gate (delayed breakouts over days/weeks are normal) |
| **Facebook — Feed / Reels** | Native watch time/completion, shares, meaningful comments | Bare external links with no native value/context; engagement bait; non-`9:16` Reels |
| **LinkedIn — Feed / Document / Video** | On-feed **dwell time**, substantive comments/conversations, shares, saves | Bare outbound links with no native value; Instagram copy-paste (*"link in bio"*); engagement bait |

---

### Step 2 — Select the Right Archetype for the Profile

Pick the structure that fits the story **and** the profile's voice (`references/archetypes-and-profiles.md`):

1. **Reference Field Guide / Dense Carousel** — 2-second scannable cover + 5–8 high-density slides (`4:5` on IG/FB, portrait multi-image on X, PDF on LinkedIn). Fires swipe depth, `click_dwell_time`, saves, and copy-link shares.
2. **High-Retention Short Video / Explainer Reel** — `9:16` vertical video (`1080 × 1920`). Sharp visual + verbal tension inside the first **1.5 seconds**, steady visual progression, clean payoff. Fires watch time, completion/rewatch, and DM sends.
3. **Timely Stance / Breaking Framing** — Clear, specific angle posted while an event, release, or policy shift is live. Challenges a broken assumption or highlights a concrete consequence — **never attacks individuals**. Fires replies and quote loops without mute/report backlash.
4. **Primary Receipt / Original Proof** — First-hand document, official act, verified screenshot, dataset, chart, or reproducible experiment nobody else fabricated. Highest trust, dark-social forwarding (DM/copy-link), and follow conversion.
5. **Community Utility / Local Service / Event Card** — Immediate practical value (date, place, concrete impact, verified official tags) with zero filler. Best for local news feeds, Stories, and civic updates.

**Portfolio rule:** Rotate archetypes instead of spamming one template until banner blindness sets in. Avoid generic platitudes, recycled quotes, and polite summaries that trigger zero dwell, zero saves, and zero shares.

---

### Step 3 — Apply the 6 Cross-Platform Craft Laws

1. **Earn the Stop (0–2 seconds):** Frame 1 / line 1 must state the core tension, visual payoff, or concrete fact immediately. Cut throat-clearing intros (*"Today let's talk about..."*, *"Here is a quick thread..."*).
2. **Earn a High-Intent Action (not passive applause):** Design deliberately for at least one high-friction action native to the target surface: copy-link/DM send, save/bookmark, full watch/read, or substantive reply/quote.
3. **Pass the Group-Chat Test:** Before publishing, write down the 2-to-6 word note a reader would type when forwarding the post to a friend or team chat (*Utility*, *Identity*, or *Early Alpha*). If no believable note exists, sharpen the insight or add concrete proof.
4. **Stay Clean on Topic, Bridge Outward on Framing:** Keep each profile within 1–2 coherent topical lanes so retrieval embeddings/clusters stay sharp. Frame specialist facts in plain language so adjacent clusters grasp the point in one glance.
5. **Originality First, Zero Cheap Bait:** Every asset must be genuinely original or materially transformed (voiceover, custom framing, verified data synthesis, original graphics) with zero third-party watermarks. Attack broken ideas or verified facts, never people; skip click-lies and engagement bait (*"Comment YES"*).
6. **Respect Platform Half-Life & Freshness:**
   - **X For You:** Hard 48h `AgeFilter` window (and a 2h cold-start exploration window for accounts `< 50k` followers). Engage thoughtfully with early replies while the thread is active; never try to game X with coordinated group-chat direct links (X's scorer explicitly ignores direct non-Home-Timeline visits).
   - **Reels / TikTok / YouTube Shorts:** Do not delete or panic after 60 minutes — non-follower expansion waves can run for days or weeks.

---

### Step 4 — Run the Pre-Flight Audit Before Publishing

Validate any single draft JSON or multi-post batch JSON (`[...]` or `{ "drafts": [...] }`) using the bundled zero-dependency auditor:

```bash
node scripts/preflight-audit.mjs --input /path/to/draft.json
# Or strict mode (non-zero exit on WARN as well as FAIL):
node scripts/preflight-audit.mjs --input /path/to/draft.json --strict --json
```

Resolve every `FAIL` before publishing and review every `WARN` against the profile's editorial rules.

### Post-Publish Review Discipline

Judge winners and build your profile's swipe file using **outlier multiples** and **high-intent rates**, not raw vanity likes or celebrity view totals:
- **Outlier multiple:** `views / followers` (especially informative on smaller, non-celebrity accounts with zero fame subsidy).
- **X:** `(shares + copy_links + quotes + replies + bookmarks) / impressions`, plus profile follows per 1,000 impressions.
- **Instagram Reels:** average watch time / completion rate and **sends per reach** (for unconnected reach).
- **Instagram Carousels:** **(saves + sends) / reach** and swipe-through retention.
- **TikTok / YouTube Shorts:** **Viewed vs. Swiped Away** (Engaged views / shown in feed), average % viewed, and shares per 1,000 views.
- **LinkedIn:** meaningful comments, saves/repost shares per 1,000 impressions, and follower conversion.

---

## Reference Index

Read only the reference file needed for the current task:

- `references/platform-mechanics.md` — Sourced 2026 ranking architecture, verified X `xai-org/x-algorithm` default weights & filters, Instagram/Meta, TikTok, YouTube Shorts, and Facebook mechanics.
- `references/myths-and-anti-patterns.md` — Debunked viral-growth myths (with code/doc citations) so agents never build around false claims.
- `references/archetypes-and-profiles.md` — Detailed blueprint for the 5 content archetypes and how to adapt them per profile type (local news, investigative media, explainers, product/dev, personal).
