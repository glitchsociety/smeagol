# Debunked Social-Algorithm Myths & Anti-Patterns

Do **not** design content or workflows around any of the following recurring myths. Every debunk below is grounded in live code or official platform documentation.

---

## Myth 1: "Bookmarks are one of the highest explicit weights in X's ranker, and >1% bookmark rate is a universal viral law"
- **Reality:** In X's live production ranker (`xai-org/x-algorithm`, `xai-value-model/scoring.rs` & `home-mixer/params/param.rs`, Dec 2026), **there is no `BookmarkWeight`** in the 37 weighted scoring terms. `bookmark_count` is hydrated metadata and `hist_top_au_30_90d_BOOKMARK` feeds long-term user history. The highest explicit positive weights in X's scorer are `share_via_copy_link` (`20.0`), `quote` (`7.0`), `reply` (`5.0`, plus `+15.0` for mutual follows), `share_via_dm` (`5.0`), `follow_author` (`4.0`), and `cont_click_dwell_time` (`0.385/sec`).
- **Cross-platform:** YouTube Shorts has no primary bookmark button; Instagram Reels prioritizes watch time and DM reshares over saves for unconnected reach (saves matter strongly on IG Explore & Carousels).
- **What actually works:** Making reference-worthy content still wins — not because of a mythical bookmark multiplier on X, but because reference-worthy posts drive high `click_dwell_time`, full-read retrieval, `share_via_copy_link`, `share_via_dm`, and saves on IG.

## Myth 2: "A single mute, hide, or report erases the credit of dozens (or 468) of likes"
- **Reality:** X engineers explicitly documented this misconception inside `xai-value-model/scoring.rs` and `home-mixer/params/param.rs` (Aug 14, 2026): weights multiply **predicted per-viewer probabilities** `P(action)`, **not raw engagement counts**. Because baseline `P(report)` is >1,000x smaller than `P(favorite)`, its negative weight (`-234.0` vs `+0.708`) must be large just to register in the weighted sum. Moreover, scoring is personalized: reports from an unrelated hostile group mainly lower predicted scores for similar viewers, not globally.
- **What actually works:** Avoiding rage-bait, click-lies, and personal attacks still matters enormously — because genuinely annoying content raises `P(not_interested)` (`-61.8`) and `P(mute)` (`-58.8`) across mainstream viewers and risks account-level `agatha/` penalties.

## Myth 3: "Coordinating link clicks from Slack, WhatsApp, or Discord group chats boosts X's algorithm via external referral traffic"
- **Reality:** X's `xai-value-model/scoring.rs` (lines 53–57) explicitly states: *"For an account to count in the algorithm's recommendation system, it must take place on a post served in Home Timeline. Directly navigating to a post (i.e., coordinating via groupchat) has no ranking impact."*
- **What actually works:** Designing posts people naturally want to share privately **does** work hugely — because the viewer triggers in-feed **`share_via_copy_link` (`+20.0`)** or **`share_via_dm` (`+5.0`)** on X, and **DM Sends per reach** on Instagram. Never waste time on engagement pods or fake direct-link traffic.

## Myth 4: "Every platform uses a 30–90 minute follower seed gate and then gives 48–72 hours of shelf life"
- **Reality:**
  - **X For You** has a hard **`AgeFilter` cutoff at 48 hours** (`MAX_POST_AGE = 48 * 3600`) — 72-hour For You distribution does not exist. Meanwhile small accounts (`<= 50k` followers) get an explicit **2-hour cold-start boost** (`author_cold_start.rs`), not merely follower-only testing.
  - **TikTok** and **Instagram Reels** (since Apr 2024) test eligible posts directly on small **non-follower** interest cohorts regardless of follower count.
  - **YouTube Shorts** is pull-based and frequently surfaces videos days or weeks after upload.
- **What actually works:** Front-load the hook into seconds 0–2 on every platform, engage actively early on X (within the 2h cold-start and 48h `AgeFilter` window), and never panic-delete a Reel/TikTok/Short after 60 minutes.

## Myth 5: "Large accounts lose because 'dormant followers' drag down early velocity"
- **Reality:** Truly dormant accounts do not open the app, so they never receive an impression and do not lower engagement-per-impression rates. What actually hurts diluted large accounts is **active-but-mismatched followers** (acquired from old topics, giveaways, or unrelated viral hits) who load the feed, scroll straight past (`not_dwelled`), and muddy the account's topic embeddings.
- **What actually works:** Keep topical lanes tight (1–2 core subjects per profile), never buy followers or run off-topic giveaways, and study small accounts achieving high outlier multiples (`views / followers`).

## Myth 6: "Copy a trending format within 48 hours for 10x reach" & "Every profile should post 1 monograph + 2–3 debates + 1 receipt per week"
- **Reality:** "48h = 10x" is fabricated math. Format fatigue and banner blindness are real, and X also runs media/MD5 deduplication (`ContentDedupUseMd5 = true`), while Instagram excludes aggregator reposts across Reels, Photos, and Carousels (Apr 30, 2026). And a rigid "1 monograph + 3 tech debates" cadence only fits solo tech/startup X creators — it fails for local news, visual explainers, or event-driven accounts.
- **What actually works:** Extract the underlying attention mechanic (fast stop, high depth, shareable proof), keep visual/editorial originality high, and match the archetype mix to the specific profile (`references/archetypes-and-profiles.md`).

## Anti-Patterns Checklist (Hard Avoid)
- Posting third-party clips/graphics with TikTok/Reels/CapCut watermarks.
- Re-uploading scraped photos/carousels without material transformation or original design.
- Opening videos or captions with throat-clearing filler (*"Today I want to talk about..."*, *"Here's a quick update..."*).
- Cheap engagement bait (*"Comment YES for the link"*, *"Like if you agree"*).
- Burst-posting 4+ posts in a row on X (hits `AuthorDiversityDecay = 0.5`).
- Personal attacks or manufactured outrage that elevate mute/report probabilities.
