import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { auditPost } from '../scripts/preflight-audit.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(__dirname);
const CLI = join(ROOT, 'scripts', 'preflight-audit.mjs');

test('passes clean X reference guide aligned with verified Dec 2026 mechanics', () => {
  const res = auditPost({
    platform: 'x',
    surface: 'for_you',
    archetype: 'reference_guide',
    hook: 'Six verified mechanics inside X For You',
    original_asset: true,
    has_watermark: false,
    target_signals: ['copy_link', 'click_dwell', 'quote'],
    group_chat_pitch: 'Real Rust weights, no myths',
    primary_lane_match: true,
    outsider_readable: true,
    expected_shelf_life_hours: 48,
    template_reuse_streak: 1,
  });
  assert.equal(res.status, 'PASS');
  assert.equal(res.summary.fail, 0);
  assert.equal(res.summary.warn, 0);
});

test('flags X myths: bookmark-only, >48h AgeFilter, burst decay, and coordinated direct links', () => {
  const res = auditPost({
    platform: 'x',
    surface: 'for_you',
    archetype: 'reference_guide',
    hook: 'Why X bookmark ratio beats everything',
    original_asset: true,
    target_signals: ['bookmark'],
    group_chat_pitch: 'Read this breakdown',
    expected_shelf_life_hours: 72,
    same_author_burst_count: 4,
    coordinated_direct_links: true,
    has_external_link_in_body: true,
    standalone_native_value: false,
  });
  assert.equal(res.status, 'FAIL');
  const codes = new Set(res.findings.map((f) => f.code));
  assert.ok(codes.has('X_COORDINATED_DIRECT_LINKS_INEFFECTIVE'));
  assert.ok(codes.has('X_BOOKMARK_ONLY_MYTH'));
  assert.ok(codes.has('X_48H_AGE_FILTER'));
  assert.ok(codes.has('X_AUTHOR_DIVERSITY_DECAY'));
  assert.ok(codes.has('X_BARE_LINK_FRICTION'));
});

test('enforces Instagram Apr 2026 originality on carousels and 9:16 vertical aspect on reels', () => {
  const unoriginalCarousel = auditPost({
    platform: 'instagram',
    surface: 'carousel',
    archetype: 'primary_receipt',
    hook: 'Official budget breakdown across 12 towns',
    aspect_ratio: '4:5',
    slide_count: 6,
    original_asset: false,
    materially_transformed: false,
    target_signals: ['save', 'dm_send'],
    group_chat_pitch: 'Look at our town budget',
  });
  assert.equal(unoriginalCarousel.status, 'FAIL');
  assert.ok(unoriginalCarousel.findings.some((f) => f.code === 'UNORIGINAL_AGGREGATOR_RISK'));

  const transformedCarousel = auditPost({
    platform: 'instagram',
    surface: 'carousel',
    archetype: 'primary_receipt',
    hook: 'Official budget breakdown across 12 towns',
    aspect_ratio: '4:5',
    slide_count: 6,
    original_asset: false,
    materially_transformed: true,
    target_signals: ['save', 'dm_send'],
    group_chat_pitch: 'Look at our town budget',
  });
  assert.equal(transformedCarousel.status, 'PASS');

  const wrongAspectReel = auditPost({
    platform: 'instagram',
    surface: 'reels',
    archetype: 'short_video',
    hook: 'Three changes taking effect Monday',
    hook_seconds: 1.4,
    aspect_ratio: '16:9',
    original_asset: true,
    target_signals: ['watch_time', 'dm_send'],
    group_chat_pitch: 'Check Monday changes',
  });
  assert.equal(wrongAspectReel.status, 'FAIL');
  assert.ok(wrongAspectReel.findings.some((f) => f.code === 'IG_VERTICAL_ASPECT_REQUIRED'));
});

test('flags Instagram Stories misused for out-of-network discovery', () => {
  const res = auditPost({
    platform: 'instagram',
    surface: 'stories',
    archetype: 'community_utility',
    hook: 'Live concert tonight at 20:00 Piazza Duomo',
    aspect_ratio: '9:16',
    original_asset: true,
    target_signals: ['reply'],
    group_chat_pitch: 'Going tonight?',
    target_out_of_network: true,
  });
  assert.equal(res.status, 'WARN');
  assert.ok(res.findings.some((f) => f.code === 'IG_STORIES_CONNECTED_ONLY'));
});

test('validates TikTok and YouTube Shorts vertical framing, hook speed, and non-follower discovery', () => {
  const res = auditPost({
    platform: 'youtube_shorts',
    surface: 'shorts',
    archetype: 'short_video',
    hook: 'Today I want to talk about our latest update',
    hook_seconds: 3.5,
    aspect_ratio: '16:9',
    original_asset: true,
    target_signals: ['bookmark'],
    group_chat_pitch: 'Cool clip',
    relies_on_follower_seed: true,
  });
  assert.equal(res.status, 'FAIL');
  const codes = new Set(res.findings.map((f) => f.code));
  assert.ok(codes.has('SLOW_WARMUP_HOOK'));
  assert.ok(codes.has('HOOK_TOO_SLOW_SECONDS'));
  assert.ok(codes.has('VERTICAL_VIDEO_REQUIRED'));
  assert.ok(codes.has('SHORTS_NO_NATIVE_BOOKMARK'));
  assert.ok(codes.has('FOLLOWER_SEED_MISCONCEPTION'));
});

test('catches watermarks, engagement bait, personal attacks, click-lies, and format fatigue', () => {
  const res = auditPost({
    platform: 'tiktok',
    surface: 'for_you',
    archetype: 'timely_stance',
    hook: 'Comment YES if you agree with this take',
    aspect_ratio: '9:16',
    original_asset: true,
    has_watermark: true,
    attacks_person: true,
    click_lie: true,
    target_signals: ['like'],
    group_chat_pitch: 'Buy our product with discount code',
    template_reuse_streak: 6,
  });
  assert.equal(res.status, 'FAIL');
  const codes = new Set(res.findings.map((f) => f.code));
  assert.ok(codes.has('THIRD_PARTY_WATERMARK'));
  assert.ok(codes.has('ENGAGEMENT_BAIT'));
  assert.ok(codes.has('PERSONAL_ATTACK_PENALTY'));
  assert.ok(codes.has('CLICK_LIE_PENALTY'));
  assert.ok(codes.has('PASSIVE_LIKE_ONLY'));
  assert.ok(codes.has('SELF_PROMO_GROUP_CHAT_PITCH'));
  assert.ok(codes.has('FORMAT_FATIGUE_RISK'));
});

test('CLI runs cleanly on example PASS and FAIL fixtures with expected exit codes', () => {
  const passOut = execFileSync('node', [CLI, '--input', join(ROOT, 'examples', 'x-monograph.json'), '--json'], {
    encoding: 'utf8',
  });
  const parsedPass = JSON.parse(passOut);
  assert.equal(parsedPass.status, 'PASS');

  const reelOut = execFileSync('node', [CLI, '--input', join(ROOT, 'examples', 'ig-reel-news.json'), '--json'], {
    encoding: 'utf8',
  });
  const parsedReel = JSON.parse(reelOut);
  assert.equal(parsedReel.status, 'PASS');

  let exitCode = 0;
  try {
    execFileSync('node', [CLI, '--input', join(ROOT, 'examples', 'bad-ragebait-repost.json'), '--json'], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
  } catch (err) {
    exitCode = err.status;
    const parsedFail = JSON.parse(err.stdout);
    assert.equal(parsedFail.status, 'FAIL');
    assert.ok(parsedFail.summary.fail >= 5);
  }
  assert.equal(exitCode, 1);
});
