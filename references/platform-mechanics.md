# Verified Platform Ranking Mechanics (December 2026)

This reference records only mechanics verified directly against open-source platform code and official platform documentation. Do not extrapolate one platform's numbers or windows onto another.

---

## 1. X — For You Feed

**Primary source:** `github.com/xai-org/x-algorithm` (verified against `main`, feature-switch sync `2026-12-23T16:00:33Z`, pushed `2026-12-24`).

### Pipeline Overview
1. **Query Hydration:** Viewer's recent engagement action sequence (main input to Phoenix), following list, blocks/mutes, muted keywords, already seen/served posts, followed topics.
2. **Candidate Sources (queried in parallel):**
   - **In-Network:** `Thunder` (`ThunderMaxResults = 1200` default) — recent posts from followed accounts.
   - **Out-of-Network:** `Phoenix` two-tower retrieval (`PhoenixMaxResults = 1000` default; updated Oct 13, 2026 to also surface posts people read all the way through), `SimClusters` (`EnableSimclustersSource = true`), and `PopularPosts`.
3. **Pre-Scoring Filters:**
   - `DropDuplicatesFilter`, `SelfTweetFilter`, blocked/muted accounts, muted keywords, already seen/served.
   - **`AgeFilter`:** Hard cutoff at **`MAX_POST_AGE = 48 * 60 * 60` (48 hours)** (`home-mixer/params/config.rs`, `home-mixer/filters/age_filter.rs`). Posts older than 48 hours are dropped from For You.
4. **Scoring (`PhoenixScorer` -> `xai-value-model` -> `VMRanker`):**
   - `PhoenixScorer` predicts per-viewer probabilities `P(action)` and continuous values (such as predicted `dwell_time` and `click_dwell_time`, upgraded Oct 8, 2026 in `phoenix/xrex/models/loss_recsys.py`).
   - **Critical semantics (`xai-value-model/scoring.rs` & `home-mixer/params/param.rs`, added Aug 14, 2026):** Weights multiply **predicted probabilities for the current viewer**, **never raw engagement counts**. Rare actions (e.g., reports) carry large magnitudes precisely because their baseline probability is >1,000x lower than a like.
   - **Only Home Timeline impressions count** in the recommendation loop (`scoring.rs` lines 53–57): directly navigating to a post URL (e.g., coordinated via a group chat) has **no ranking impact**.

### Verified Default Value-Model Weights (`home-mixer/params/param.rs` & `vm-ranker/params.rs`)

| Signal / Head | Default Weight | Notes |
|---|---|---|
| `share_via_copy_link` | **`+20.0`** | In-app Copy Link action (strongest explicit share lever) |
| `quote` | **`+7.0`** | Quote-post probability |
| `reply` | **`+5.0`** | Base reply weight; **`+15.0` boost** on original posts from mutually followed authors (`BidirectionalFollowReplyWeightBoost`, rolled out Jul 2026) |
| `share_via_dm` | **`+5.0`** | In-app DM forward |
| `follow_author` | **`+4.0`** | Post converts viewer into follower |
| `share` | **`+2.118`** | General share menu action |
| `retweet` | **`+1.0`** | Repost |
| `favorite` | **`+0.708`** | Like (baseline low-friction action) |
| `cont_click_dwell_time` | **`+0.385` / sec** | Continuous time spent after clicking into the post/thread |
| `click` | **`+0.274`** | Post click / detail expansion |
| `open_link` | **`+0.2`** | External link click |
| `photo_expand` | **`+0.05`** | Expanding image media |
| `dwell` | **`+0.05`** | Binary dwell indicator |
| `quoted_click` | **`+0.05`** | Clicking quoted post |
| `post_unexplored` | **`+0.02`** | Unexplored post dwell signal |
| `profile_visit_secs` | **`+0.01` / sec** | Time spent visiting author profile (`vm-ranker`) |
| `cont_dwell_time` | **`+0.0075` / sec** | Continuous in-feed viewport dwell time |
| `video_continuation` | **`+0.005`** | Video continuation (`vm-ranker`) |
| `future_time_5m` | **`+0.000225`** | Session continuation over next 5 minutes (`vm-ranker`) |
| `not_dwelled` | **`-0.02`** | Fast scroll-past penalty |
| `block_author` | **`-31.2`** | Predicted author block |
| `mute_author` | **`-58.8`** | Predicted author mute |
| `not_interested` | **`-61.8`** | Predicted "Not interested in this post" |
| `report` | **`-234.0`** | Predicted report |

*Note on Bookmarks:* `bookmark` does **not** have a direct term in `xai-value-model/scoring.rs`'s 37 `weighted_terms`. `bookmark_count` is hydrated in post metadata and `hist_top_au_30_90d_BOOKMARK` is used as a long-term user-interest history feature (`phoenix/xrex/data/recsys/id_list_presets.py`). Reference-grade posts still win on X because they strongly trigger `click_dwell_time` (`+0.385/s`), `share_via_copy_link` (`+20.0`), `share_via_dm` (`+5.0`), `photo_expand`, and full-read retrieval.

### Verified Post-Fusion Multipliers & Exploration (`vm-ranker/params.rs`, `home-mixer/scorers/author_cold_start.rs`)
- **Out-of-Network discount:** `OonWeightFactor = 0.75` (`TopicOonWeightFactor = 0.5`). Out-of-network posts need ~33% stronger predicted value to outrank an equivalent in-network candidate.
- **Author diversity decay:** `EnableAuthorDiversity = true`, `AuthorDiversityDecay = 0.5`, `AuthorDiversityFloor = 0.25`. Multiple posts from the same author in one feed batch decay rapidly — do not burst-post 5 items back-to-back.
- **Small-account cold-start boost (`author_cold_start.rs`):** Active (`EnableViewerColdStart = true`, `EnableColdStartThompsonSampling = true`) for accounts with `<= 50,000` followers (`ColdStartFollowerCap`), posts younger than **2 hours** (`ColdStartMaxPostAgeSecs = 7200`), and `< 200` impressions (`ColdStartImpressionThreshold`).
- **Content deduplication (`content_dedup.rs`):** `ContentDedupEnabled = true`, `ContentDedupUseMd5 = true` — reposting identical media MD5s gets deduplicated/suppressed.
- **Feed diversity (`dpp.rs`):** `DppEnabled = true` (`DppTheta = 0.65`) — Determinantal Point Processes enforce visual/semantic diversity across the ranked timeline.
- **Account-level trust & safety labels:** `agatha/` (blocks/reports relative to favorites), `bdsm/` (inauthentic/bot behavioral sequence transformer), `user-cred-v2/` (PageRank over follow & engagement edges), and `visibility-filtering/`.

---

## 2. Instagram (Reels, Feed/Carousels, Explore, Stories)

**Primary sources:**
- Instagram Official: *Instagram Ranking Explained* (`about.instagram.com/blog/announcements/instagram-ranking-explained`)
- Instagram Creators: *Helping Creators Find New Audiences* (`creators.instagram.com/blog/recommendations-and-originality`, Apr 30, 2024)
- Instagram Creators: *Rewarding Original Creators on Instagram* (`creators.instagram.com/blog/rewarding-original-creators-on-instagram`, Apr 30, 2026)
- Instagram Creators: *Original Content Guidelines* (`creators.instagram.com/original-content-guidelines`)

### Core Mechanics
- **Separate algorithms per surface:** Feed, Stories, Explore, Reels, and Search each run distinct models and objectives.
- **Reels (unconnected discovery):**
  - Every eligible original Reel (no third-party watermarks, compliant with recommendation guidelines) is tested on a **small audience likely to enjoy it regardless of whether they follow the account** (Apr 2024 update). Top performers expand in concentric waves.
  - Key predicted actions: **watch all the way through / watch time**, **reshare (especially DM sends)**, **like**, and **audio page taps**.
- **Explore & Feed Carousels (`4:5`, `1080 × 1350`):**
  - Explore explicitly prioritizes **likes, saves, and shares** plus early velocity.
  - Multi-slide Carousels increase dwell time and swipes, and Instagram can re-surface an unengaged carousel starting from Slide 2.
- **Originality enforcement (Apr 2024 Reels -> expanded Apr 30, 2026 to Photos & Carousels):**
  - Accounts that primarily aggregate or re-upload others' work in Reels, Photos, **or Carousels** are **removed from recommendations** (only existing followers can see them).
  - Third-party material is only considered original when **materially edited/transformed** (original voiceover, editorial framing, commentary, custom visual design, or original data synthesis).
- **Stories:**
  - Connected-reach surface (followers only). Ranked by **viewing history**, **engagement history** (likes, DM replies), and **closeness**. Optimize for rapid comprehension and genuine DM replies/reactions, not discovery hacks.

---

## 3. TikTok — For You Feed

**Primary source:** TikTok Newsroom: *How TikTok recommends videos #ForYou* (`newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you`).

- **Follower count is NOT a direct ranking factor:** TikTok explicitly states that neither follower count nor previous high-performing videos are direct factors in the recommendation system. New videos are tested directly on non-follower interest cohorts.
- **Top signals:**
  1. **User interactions:** Full video completion (especially on longer videos), rewatches, shares, comments, likes, follows, and negative feedback ("Not Interested", hides, fast skips).
  2. **Video information:** Captions, spoken/on-screen keywords, sounds, hashtags (used to match the initial interest cohort cleanly).
  3. **Device/account settings:** Language, country, device type (lower weight than active interactions).

---

## 4. YouTube Shorts

**Primary source:** YouTube Help: *YouTube performance FAQ* (`support.google.com/youtube/answer/141805`) and *Get started creating YouTube Shorts* (`support.google.com/youtube/answer/10059070`, updated post-Mar 31, 2025).

- **Engaged views vs. raw starts (Mar 31, 2025 update):** Public "Views" now count every play/replay start, while YouTube Analytics preserves **"Engaged views"** (viewers who chose to continue watching rather than swiping away). Monetization and real audience satisfaction track **Engaged views**, **Viewed vs. Swiped Away**, and **Average Percentage Viewed**.
- **Pull-based discovery, not push-based:** YouTube's recommender finds videos for viewers when they arrive; it does **not** impose a strict 30–90 minute death gate. Shorts commonly sit quiet for days or weeks before picking up an audience wave.
- **First 1–3 seconds are decisive:** Because Shorts auto-play in a vertical swipe feed, eliminating slow intros directly improves the Viewed-vs-Swiped-Away ratio.

---

## 5. Facebook (Feed & Reels)

- **Native video/Reels & multi-image digests** consistently outperform bare outbound-link posts in organic reach.
- Primary organic expansion levers: watch time / completion on Reels & video digests, meaningful shares/comments, and local/community relevance without click-bait or engagement-bait phrasing.

---

## 6. LinkedIn (Feed, Document Carousels & Native Video)

**Primary source:** LinkedIn Engineering: *Understanding dwell time to improve LinkedIn feed ranking* (`linkedin.com/blog/engineering/feed/understanding-feed-dwell-time`).

- **On-feed dwell time is an explicit ranking signal:** LinkedIn Engineering models both **dwell time on the feed** (time spent reading/swiping without immediately scrolling past) and **dwell time after clicking** into a post or document. Fast scroll-past ("skip") acts as a negative implicit signal.
- **Native formats win dwell depth:** Structured native text posts, multi-slide PDF/Document carousels, and native editorial visuals keep readers dwelling on-feed longer than bare outbound links.
- **Avoid cross-platform copy-paste artifacts:** Never carry Instagram-only phrasing (*"link in bio"*) or engagement-bait prompts into LinkedIn copy.
