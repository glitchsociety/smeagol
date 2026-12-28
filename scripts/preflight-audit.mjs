#!/usr/bin/env node
import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PLATFORMS = new Set([
  'x',
  'instagram',
  'tiktok',
  'youtube_shorts',
  'facebook',
  'linkedin',
]);

export const SURFACES_BY_PLATFORM = {
  x: new Set(['for_you']),
  instagram: new Set(['reels', 'carousel', 'feed', 'stories']),
  tiktok: new Set(['for_you']),
  youtube_shorts: new Set(['shorts']),
  facebook: new Set(['feed', 'reels']),
  linkedin: new Set(['feed', 'carousel', 'document', 'video']),
};

export const ARCHETYPES = new Set([
  'reference_guide',
  'short_video',
  'timely_stance',
  'primary_receipt',
  'community_utility',
]);

export const PLATFORM_HIGH_INTENT_SIGNALS = {
  x: new Set(['copy_link', 'quote', 'reply', 'dm_share', 'click_dwell', 'follow', 'retweet', 'share']),
  instagram: new Set(['watch_time', 'dm_send', 'save', 'reply', 'dm_reply', 'share', 'completion', 'comment']),
  tiktok: new Set(['completion', 'rewatch', 'watch_time', 'share', 'comment', 'save']),
  youtube_shorts: new Set(['engaged_view', 'completion', 'rewatch', 'watch_time', 'share', 'comment']),
  facebook: new Set(['watch_time', 'share', 'comment', 'completion']),
  linkedin: new Set(['dwell_time', 'comment', 'share', 'save', 'follow', 'watch_time']),
};

const PASSIVE_SIGNALS = new Set(['like', 'likes', 'favorite', 'favorites']);

const THROAT_CLEARING_PATTERNS = [
  /^\s*(today\s+(i\s+want|we\s+are\s+going|let'?s)|in\s+this\s+(video|post|thread|reel|carousel)|hey\s+guys|welcome\s+back|here(?:'s|\s+is)\s+a\s+quick\s+(update|thread)|a\s+quick\s+thread\s+(on|about))/i,
  /^\s*(oggi\s+(vi\s+parlo|parliamo|voglio\s+parlarvi)|in\s+questo\s+(video|post|reel|thread|carosello)|ciao\s+a\s+tutti|salve\s+a\s+tutti|buongiorno\s+a\s+tutti|ecco\s+un\s+breve\s+aggiornamento)/i,
];

const ENGAGEMENT_BAIT_PATTERNS = [
  /\b(comment\s+["']?(yes|link|info|me)["']?|like\s+if\s+you\s+agree|repost\s+if\s+you\s+agree|tag\s+\d+\s+friends|follow\s+for\s+part\s+2\s+only)\b/i,
  /\b(commenta\s+(?:con\s+)?["']?(si|sì|link|info)["']?|scrivi\s+["']?(si|sì|link|info)["']?\s+nei\s+commenti|metti\s+like\s+se\s+sei\s+d'?accordo|lascia\s+un\s+like\s+se|condividi\s+se\s+sei\s+d'?accordo|tagga\s+\d+\s+amici|seguimi\s+per\s+la\s+parte\s+2)\b/i,
];

const SELF_PROMO_PITCH_PATTERNS = [
  /\b(buy\s+our|buy\s+now|check\s+out\s+our\s+product|subscribe\s+now|our\s+new\s+offer|discount\s+code|compra\s+il\s+nostro|scopri\s+la\s+nostra\s+offerta|sconto)\b/i,
];

function addFinding(findings, severity, code, message, fix) {
  findings.push({ severity, code, message, fix });
}

function wordCount(text) {
  if (typeof text !== 'string') return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function auditPost(draft) {
  const findings = [];

  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) {
    return {
      status: 'FAIL',
      summary: { fail: 1, warn: 0, info: 0 },
      findings: [
        {
          severity: 'FAIL',
          code: 'INVALID_INPUT',
          message: 'Draft payload must be a JSON object.',
          fix: 'Provide a valid JSON object describing the draft post.',
        },
      ],
    };
  }

  const platform = typeof draft.platform === 'string' ? draft.platform.trim().toLowerCase() : '';
  if (!PLATFORMS.has(platform)) {
    addFinding(
      findings,
      'FAIL',
      'INVALID_PLATFORM',
      `Unsupported or missing platform "${draft.platform ?? ''}".`,
      `Set "platform" to one of: ${[...PLATFORMS].join(', ')}.`
    );
  }

  const allowedSurfaces = SURFACES_BY_PLATFORM[platform];
  const surface = typeof draft.surface === 'string' ? draft.surface.trim().toLowerCase() : '';
  if (allowedSurfaces && !allowedSurfaces.has(surface)) {
    addFinding(
      findings,
      'FAIL',
      'INVALID_SURFACE',
      `Surface "${draft.surface ?? ''}" is not valid for platform "${platform}".`,
      `Set "surface" to one of: ${[...allowedSurfaces].join(', ')}.`
    );
  }

  const archetype = typeof draft.archetype === 'string' ? draft.archetype.trim().toLowerCase() : '';
  if (!ARCHETYPES.has(archetype)) {
    addFinding(
      findings,
      'WARN',
      'UNKNOWN_ARCHETYPE',
      `Archetype "${draft.archetype ?? ''}" is missing or non-standard.`,
      `Pick one of: ${[...ARCHETYPES].join(', ')}.`
    );
  }

  const hook = typeof draft.hook === 'string' ? draft.hook.trim() : '';
  const body = typeof draft.body === 'string' ? draft.body.trim() : '';
  const combinedText = `${hook}\n${body}`;

  if (!hook || hook.length < 6) {
    addFinding(
      findings,
      'FAIL',
      'MISSING_HOOK',
      'Opening hook / Frame 1 headline is missing or too short to stop the scroll.',
      'Front-load the sharpest concrete fact, visual payoff, or tension in Frame 1 / Line 1.'
    );
  } else {
    if (THROAT_CLEARING_PATTERNS.some((rx) => rx.test(hook))) {
      addFinding(
        findings,
        'FAIL',
        'SLOW_WARMUP_HOOK',
        'Hook opens with slow throat-clearing boilerplate instead of immediate tension or payoff.',
        'Delete the introductory warm-up and start directly on the core fact, tension, or visual payoff.'
      );
    }
    if (wordCount(hook) > 22) {
      addFinding(
        findings,
        'WARN',
        'LONG_HOOK',
        `Hook has ${wordCount(hook)} words; hard to scan in under 2 seconds.`,
        'Trim Frame 1 / Line 1 to <= 15-18 crisp words so a stranger absorbs it instantly.'
      );
    }
  }

  if (typeof draft.hook_seconds === 'number') {
    if (!Number.isFinite(draft.hook_seconds) || draft.hook_seconds < 0) {
      addFinding(
        findings,
        'WARN',
        'INVALID_HOOK_SECONDS',
        `Invalid hook_seconds value "${draft.hook_seconds}".`,
        'Set hook_seconds to a non-negative number of seconds (target <= 2.0s).'
      );
    } else if (draft.hook_seconds > 2.0) {
      addFinding(
        findings,
        'FAIL',
        'HOOK_TOO_SLOW_SECONDS',
        `Video hook takes ${draft.hook_seconds}s to land (must arrest scroll within <= 2.0s).`,
        'Move the visual/verbal payoff into seconds 0.0-1.5 to prevent fast swipe-away.'
      );
    }
  }

  if (draft.has_watermark === true) {
    addFinding(
      findings,
      'FAIL',
      'THIRD_PARTY_WATERMARK',
      'Asset carries a visible third-party platform watermark.',
      'Re-export cleanly from the original render pipeline with zero third-party watermarks.'
    );
  }

  const isOriginal = draft.original_asset === true || draft.materially_transformed === true;
  if (draft.original_asset === false && draft.materially_transformed !== true) {
    const isIgSurface = platform === 'instagram' && (surface === 'reels' || surface === 'carousel' || surface === 'feed');
    addFinding(
      findings,
      isIgSurface ? 'FAIL' : 'WARN',
      'UNORIGINAL_AGGREGATOR_RISK',
      isIgSurface
        ? 'Unoriginal photo/carousel/reel without material transformation violates Instagram originality guidelines (Apr 2024 Reels + Apr 30, 2026 Photos & Carousels) and risks recommendation exclusion.'
        : 'Unoriginal re-uploaded media risks deduplication (e.g., X ContentDedup MD5) and lower recommendation reach.',
      'Produce original visuals/data or add material transformation (original voiceover, editorial framing, custom design).'
    );
  } else if (!isOriginal && draft.original_asset === undefined) {
    addFinding(
      findings,
      'WARN',
      'ORIGINALITY_UNDECLARED',
      'Asset originality is not declared ("original_asset" / "materially_transformed").',
      'Explicitly confirm original_asset: true or materially_transformed: true.'
    );
  }

  if (draft.attacks_person === true) {
    addFinding(
      findings,
      'FAIL',
      'PERSONAL_ATTACK_PENALTY',
      'Post attacks a person rather than an assumption, policy, or verified fact — elevates mute/block/report probabilities.',
      'Reframe around the underlying claim, policy, or verifiable evidence.'
    );
  }

  if (draft.click_lie === true) {
    addFinding(
      findings,
      'FAIL',
      'CLICK_LIE_PENALTY',
      'Headline/frame makes a promise the body does not fulfill, driving Not Interested / hide signals.',
      'Align Frame 1 strictly with the verified payoff delivered in the post.'
    );
  }

  if (ENGAGEMENT_BAIT_PATTERNS.some((rx) => rx.test(combinedText))) {
    addFinding(
      findings,
      'FAIL',
      'ENGAGEMENT_BAIT',
      'Copy contains cheap engagement-bait phrasing ("comment YES", "like if you agree").',
      'Replace bait with genuine utility, a specific question, or reference value.'
    );
  }

  const targetSignals = Array.isArray(draft.target_signals)
    ? draft.target_signals.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
    : [];
  const validPlatformSignals = PLATFORM_HIGH_INTENT_SIGNALS[platform];

  if (targetSignals.length === 0) {
    addFinding(
      findings,
      'WARN',
      'NO_HIGH_INTENT_SIGNAL',
      'No high-intent target signal declared.',
      validPlatformSignals
        ? `Target at least one high-intent signal for ${platform}: ${[...validPlatformSignals].join(', ')}.`
        : 'Declare at least one high-intent target signal beyond passive likes.'
    );
  } else {
    if (targetSignals.every((s) => PASSIVE_SIGNALS.has(s))) {
      addFinding(
        findings,
        'WARN',
        'PASSIVE_LIKE_ONLY',
        'Post optimizes only for passive likes instead of high-intent actions.',
        validPlatformSignals
          ? `Add a high-intent lever for ${platform}: ${[...validPlatformSignals].join(', ')}.`
          : 'Optimize for saves, shares/DM sends, replies/quotes, or full retention.'
      );
    }
    if (platform === 'x' && targetSignals.length === 1 && targetSignals[0] === 'bookmark') {
      addFinding(
        findings,
        'WARN',
        'X_BOOKMARK_ONLY_MYTH',
        'X live scorer (xai-value-model/scoring.rs) has no direct BookmarkWeight; bookmarks are history/metadata features.',
        'Pair reference utility with explicit click_dwell, copy_link, dm_share, or quote levers.'
      );
    }
    if (platform === 'youtube_shorts' && targetSignals.includes('bookmark')) {
      addFinding(
        findings,
        'WARN',
        'SHORTS_NO_NATIVE_BOOKMARK',
        'YouTube Shorts does not rank primarily on a bookmark button.',
        'Optimize for engaged_view (Viewed vs. Swiped Away), completion/rewatch, and share.'
      );
    }
    if (validPlatformSignals) {
      const unknownSignals = targetSignals.filter((s) => {
        if (validPlatformSignals.has(s) || PASSIVE_SIGNALS.has(s)) return false;
        if (s === 'bookmark' && (platform === 'x' || platform === 'youtube_shorts')) return false;
        return true;
      });
      if (unknownSignals.length > 0) {
        addFinding(
          findings,
          'WARN',
          'UNRECOGNIZED_TARGET_SIGNAL',
          `Unrecognized or off-platform target signal(s) for "${platform}": ${unknownSignals.join(', ')}.`,
          `Use verified high-intent signals for ${platform}: ${[...validPlatformSignals].join(', ')}.`
        );
      }
    }
  }

  const pitch = typeof draft.group_chat_pitch === 'string' ? draft.group_chat_pitch.trim() : '';
  if (!pitch) {
    addFinding(
      findings,
      'WARN',
      'MISSING_GROUP_CHAT_PITCH',
      'Group-chat shareability test is empty (no realistic note a reader would write when forwarding).',
      'Add a 2-8 word realistic forwarding note (Utility, Identity, or Early Alpha).'
    );
  } else if (SELF_PROMO_PITCH_PATTERNS.some((rx) => rx.test(pitch))) {
    addFinding(
      findings,
      'WARN',
      'SELF_PROMO_GROUP_CHAT_PITCH',
      'Group-chat forwarding pitch reads like self-promotion; people rarely DM sales pitches.',
      'Reframe around concrete utility, verifiable proof, or sharp insight for the recipient.'
    );
  }

  if (draft.primary_lane_match === false) {
    addFinding(
      findings,
      'WARN',
      'OFF_LANE_TOPIC',
      'Topic sits outside the profile core 1-2 topical lanes, adding noise to retrieval embeddings/clusters.',
      'Re-anchor the story to the profile core lane or route it to a different profile.'
    );
  }

  if (draft.outsider_readable === false && draft.target_out_of_network !== false) {
    addFinding(
      findings,
      'WARN',
      'JARGON_CEILING',
      'Post targets out-of-network discovery but is flagged as unreadable outside internal jargon.',
      'Keep domain depth while rewriting Frame 1 and takeaway so an adjacent cluster gets it in one glance.'
    );
  }

  if (typeof draft.template_reuse_streak === 'number' && draft.template_reuse_streak >= 5) {
    addFinding(
      findings,
      'WARN',
      'FORMAT_FATIGUE_RISK',
      `Identical visual/structural template reused ${draft.template_reuse_streak} consecutive times (banner blindness risk).`,
      'Rotate archetype, opening framing, or visual layout while preserving brand identity.'
    );
  }

  // Platform-specific structural checks
  if (platform === 'x') {
    if (draft.coordinated_direct_links === true) {
      addFinding(
        findings,
        'FAIL',
        'X_COORDINATED_DIRECT_LINKS_INEFFECTIVE',
        'X scoring.rs explicitly ignores direct non-Home-Timeline link navigation (groupchat coordination has zero ranking impact) and risks inauthentic-behavior labels (bdsm/).',
        'Remove direct-link coordination; earn in-feed share_via_copy_link and share_via_dm organically.'
      );
    }
    if (typeof draft.expected_shelf_life_hours === 'number' && draft.expected_shelf_life_hours > 48) {
      addFinding(
        findings,
        'WARN',
        'X_48H_AGE_FILTER',
        `Expected shelf life (${draft.expected_shelf_life_hours}h) exceeds X For You hard AgeFilter cutoff (48h).`,
        'Plan X conversation/reply engagement inside the first 2h-48h window.'
      );
    }
    if (typeof draft.same_author_burst_count === 'number' && draft.same_author_burst_count >= 3) {
      addFinding(
        findings,
        'WARN',
        'X_AUTHOR_DIVERSITY_DECAY',
        `Bursting ${draft.same_author_burst_count} posts back-to-back triggers X AuthorDiversityDecay (0.5, floor 0.25).`,
        'Space posts out across the day instead of posting in rapid bursts.'
      );
    }
    if (draft.has_external_link_in_body === true && draft.standalone_native_value !== true) {
      addFinding(
        findings,
        'WARN',
        'X_BARE_LINK_FRICTION',
        'Outbound link in X post body without standalone native value reduces click_dwell_time and in-feed engagement.',
        'Deliver complete standalone value in the post/media itself and place secondary links cleanly without forcing an immediate bounce.'
      );
    }
  }

  if (platform === 'instagram') {
    if (surface === 'carousel') {
      if (typeof draft.slide_count === 'number' && draft.slide_count < 3) {
        addFinding(
          findings,
          'WARN',
          'IG_CAROUSEL_TOO_SHORT',
          `Carousel has only ${draft.slide_count} slides; under-utilizes multi-slide swipe depth.`,
          'Use 5-8 crisp slides when building a guide/dossier, or switch surface to single feed post.'
        );
      }
      if (draft.aspect_ratio && draft.aspect_ratio !== '4:5') {
        addFinding(
          findings,
          'WARN',
          'IG_CAROUSEL_ASPECT_RATIO',
          `Carousel aspect ratio is "${draft.aspect_ratio}"; 4:5 (1080x1350) maximizes mobile feed real estate.`,
          'Render Instagram carousels at 4:5 (1080x1350).'
        );
      }
    }
    if (surface === 'reels' || surface === 'stories') {
      if (draft.aspect_ratio && draft.aspect_ratio !== '9:16') {
        addFinding(
          findings,
          'FAIL',
          'IG_VERTICAL_ASPECT_REQUIRED',
          `Instagram ${surface} requires vertical 9:16 framing, got "${draft.aspect_ratio}".`,
          'Render at 9:16 (1080x1920) respecting UI safe zones.'
        );
      }
    }
    if (surface === 'stories' && draft.target_out_of_network === true) {
      addFinding(
        findings,
        'WARN',
        'IG_STORIES_CONNECTED_ONLY',
        'Instagram Stories only reach existing followers (connected reach), not out-of-network discovery.',
        'Use Reels or original 4:5 Carousels for unconnected discovery; use Stories for follower utility and DM replies.'
      );
    }
  }

  if (platform === 'tiktok' || platform === 'youtube_shorts') {
    if (draft.aspect_ratio && draft.aspect_ratio !== '9:16') {
      addFinding(
        findings,
        'FAIL',
        'VERTICAL_VIDEO_REQUIRED',
        `${platform} requires vertical 9:16 video framing, got "${draft.aspect_ratio}".`,
        'Render at 9:16 (1080x1920).'
      );
    }
    if (draft.relies_on_follower_seed === true) {
      addFinding(
        findings,
        'WARN',
        'FOLLOWER_SEED_MISCONCEPTION',
        `${platform} tests videos directly on non-follower interest cohorts; do not design assuming follower context.`,
        'Make Frame 1 100% self-explanatory to a cold stranger who has never heard of the account.'
      );
    }
  }

  if (platform === 'facebook') {
    if (surface === 'reels' && draft.aspect_ratio && draft.aspect_ratio !== '9:16') {
      addFinding(
        findings,
        'FAIL',
        'FB_REELS_VERTICAL_ASPECT_REQUIRED',
        `Facebook reels require vertical 9:16 framing, got "${draft.aspect_ratio}".`,
        'Render Facebook Reels at 9:16 (1080x1920) respecting UI safe zones.'
      );
    }
    if (draft.has_external_link_in_body === true && draft.standalone_native_value !== true) {
      addFinding(
        findings,
        'WARN',
        'FB_BARE_LINK_DROP',
        'Bare external link posts on Facebook underperform native video, Reels, and self-contained digests.',
        'Deliver native media/summary in-post and keep external URLs secondary.'
      );
    }
  }

  if (platform === 'linkedin') {
    if (/\blink\s+in\s+bio\b/i.test(combinedText)) {
      addFinding(
        findings,
        'FAIL',
        'LI_LINK_IN_BIO_ARTIFACT',
        'LinkedIn copy contains Instagram-only phrasing ("link in bio").',
        'Adapt copy natively for LinkedIn and remove Instagram-specific CTA phrasing.'
      );
    }
    if ((surface === 'carousel' || surface === 'document') && typeof draft.slide_count === 'number' && draft.slide_count < 3) {
      addFinding(
        findings,
        'WARN',
        'LI_DOCUMENT_TOO_SHORT',
        `LinkedIn ${surface} has only ${draft.slide_count} slides; under-utilizes on-feed dwell depth.`,
        'Use 5-8 structured slides for a LinkedIn document/carousel, or switch surface to single feed post.'
      );
    }
    if (draft.has_external_link_in_body === true && draft.standalone_native_value !== true) {
      addFinding(
        findings,
        'WARN',
        'LI_BARE_LINK_DROP',
        'External link in LinkedIn post without standalone native value cuts on-feed dwell time.',
        'Deliver complete standalone insight natively in the post or document before linking out.'
      );
    }
  }

  const summary = {
    fail: findings.filter((f) => f.severity === 'FAIL').length,
    warn: findings.filter((f) => f.severity === 'WARN').length,
    info: findings.filter((f) => f.severity === 'INFO').length,
  };
  const status = summary.fail > 0 ? 'FAIL' : summary.warn > 0 ? 'WARN' : 'PASS';

  return {
    status,
    platform,
    surface,
    archetype,
    summary,
    findings,
  };
}

export function auditBatch(drafts) {
  if (!Array.isArray(drafts) || drafts.length === 0) {
    return {
      mode: 'batch',
      status: 'FAIL',
      total: 0,
      passed: 0,
      warned: 0,
      failed: 0,
      summary: { fail: 1, warn: 0, info: 0 },
      results: [
        {
          index: 0,
          id: null,
          status: 'FAIL',
          summary: { fail: 1, warn: 0, info: 0 },
          findings: [
            {
              severity: 'FAIL',
              code: 'INVALID_BATCH',
              message: 'Batch payload must be a non-empty array of draft objects.',
              fix: 'Provide a JSON array of draft objects or { "drafts": [ ... ] }.',
            },
          ],
        },
      ],
    };
  }

  const results = drafts.map((draft, index) => {
    const id =
      draft && typeof draft === 'object' && !Array.isArray(draft)
        ? (typeof draft.id === 'string' && draft.id.trim()) ||
          (typeof draft.key === 'string' && draft.key.trim()) ||
          null
        : null;
    return {
      index,
      id,
      ...auditPost(draft),
    };
  });

  const passed = results.filter((r) => r.status === 'PASS').length;
  const warned = results.filter((r) => r.status === 'WARN').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  const summary = {
    fail: results.reduce((acc, r) => acc + r.summary.fail, 0),
    warn: results.reduce((acc, r) => acc + r.summary.warn, 0),
    info: results.reduce((acc, r) => acc + r.summary.info, 0),
  };
  const status = failed > 0 ? 'FAIL' : warned > 0 ? 'WARN' : 'PASS';

  return {
    mode: 'batch',
    status,
    total: results.length,
    passed,
    warned,
    failed,
    summary,
    results,
  };
}

function parseArgs(argv) {
  const opts = { input: null, json: false, strict: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--input' || arg === '-i') {
      opts.input = argv[++i] ?? null;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function formatTextReport(result) {
  if (result.mode === 'batch') {
    const lines = [
      `Batch Status: ${result.status} (${result.total} drafts: ${result.passed} PASS, ${result.warned} WARN, ${result.failed} FAIL · ${result.summary.fail} FAIL findings, ${result.summary.warn} WARN findings)`,
    ];
    for (const item of result.results) {
      const label = item.id ? `#${item.index + 1} (${item.id})` : `#${item.index + 1}`;
      lines.push(
        `\n[${label}] ${item.status} — ${item.platform || 'unknown'}/${item.surface || 'unknown'} · archetype=${item.archetype || 'unset'} (${item.summary.fail} FAIL, ${item.summary.warn} WARN)`
      );
      if (item.findings.length === 0) {
        lines.push('  All pre-flight checks passed.');
      } else {
        for (const f of item.findings) {
          lines.push(`  - [${f.severity}] ${f.code}: ${f.message}`);
          lines.push(`    Fix: ${f.fix}`);
        }
      }
    }
    return lines.join('\n');
  }

  const lines = [
    `Status: ${result.status} (${result.summary.fail} FAIL, ${result.summary.warn} WARN)`,
    `Target: ${result.platform || 'unknown'}/${result.surface || 'unknown'} · archetype=${result.archetype || 'unset'}`,
  ];
  if (result.findings.length === 0) {
    lines.push('All pre-flight checks passed.');
  } else {
    for (const f of result.findings) {
      lines.push(`- [${f.severity}] ${f.code}: ${f.message}`);
      lines.push(`  Fix: ${f.fix}`);
    }
  }
  return lines.join('\n');
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }

  if (opts.help) {
    console.log(
      'Usage: node scripts/preflight-audit.mjs --input <draft-or-batch.json> [--json] [--strict]'
    );
    process.exit(0);
  }

  let raw;
  try {
    raw = opts.input ? readFileSync(opts.input, 'utf8') : readFileSync(0, 'utf8');
  } catch (err) {
    console.error(`Failed to read input: ${err.message}`);
    process.exit(2);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error(`Invalid JSON input: ${err.message}`);
    process.exit(2);
  }

  const result = Array.isArray(parsed)
    ? auditBatch(parsed)
    : parsed && typeof parsed === 'object' && Array.isArray(parsed.drafts)
      ? auditBatch(parsed.drafts)
      : auditPost(parsed);

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatTextReport(result));
  }

  if (result.status === 'FAIL' || (opts.strict && result.status === 'WARN')) {
    process.exit(1);
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(resolve(process.argv[1]));
  } catch {
    return fileURLToPath(import.meta.url) === resolve(process.argv[1]);
  }
}

if (isMainModule()) {
  main();
}
