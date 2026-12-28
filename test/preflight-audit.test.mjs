import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { auditPost, auditBatch } from '../scripts/preflight-audit.mjs';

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
  assert.ok(!codes.has('UNRECOGNIZED_TARGET_SIGNAL'));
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

test('enforces Facebook Reels 9:16 vertical aspect ratio and LinkedIn native constraints', () => {
  const badFbReel = auditPost({
    platform: 'facebook',
    surface: 'reels',
    archetype: 'short_video',
    hook: 'Five confirmed local updates from the province today',
    hook_seconds: 1.4,
    aspect_ratio: '16:9',
    original_asset: true,
    target_signals: ['watch_time', 'share'],
    group_chat_pitch: 'Clean summary of today local news',
  });
  assert.equal(badFbReel.status, 'FAIL');
  assert.ok(badFbReel.findings.some((f) => f.code === 'FB_REELS_VERTICAL_ASPECT_REQUIRED'));

  const cleanLinkedIn = auditPost({
    platform: 'linkedin',
    surface: 'feed',
    archetype: 'timely_stance',
    hook: 'When an AI workflow breaks in production, the root cause is rarely the model',
    aspect_ratio: '1.91:1',
    body: 'Three human-control gates every engineering team should enforce before granting write permissions.',
    original_asset: true,
    target_signals: ['dwell_time', 'comment', 'share'],
    group_chat_pitch: 'Useful AI governance checklist for our team',
  });
  assert.equal(cleanLinkedIn.status, 'PASS');

  const badLinkedIn = auditPost({
    platform: 'linkedin',
    surface: 'document',
    archetype: 'reference_guide',
    hook: 'How we deploy agents safely',
    body: 'Read the full guide via link in bio.',
    slide_count: 2,
    original_asset: true,
    has_external_link_in_body: true,
    standalone_native_value: false,
    target_signals: ['dwell_time'],
    group_chat_pitch: 'Agent safety notes',
  });
  assert.equal(badLinkedIn.status, 'FAIL');
  const liCodes = new Set(badLinkedIn.findings.map((f) => f.code));
  assert.ok(liCodes.has('LI_LINK_IN_BIO_ARTIFACT'));
  assert.ok(liCodes.has('LI_DOCUMENT_TOO_SHORT'));
  assert.ok(liCodes.has('LI_BARE_LINK_DROP'));
});

test('flags unrecognized or cross-platform target signals and Italian bait/warmup patterns', () => {
  const badSignal = auditPost({
    platform: 'instagram',
    surface: 'reels',
    archetype: 'short_video',
    hook: 'Salve a tutti, ecco cosa cambia da lunedì sui bus',
    body: 'Scrivi SI nei commenti per ricevere gli orari!',
    hook_seconds: 1.2,
    aspect_ratio: '9:16',
    original_asset: true,
    target_signals: ['copy_link', 'totally_fake_metric'],
    group_chat_pitch: 'Nuovi orari bus da lunedì',
  });
  assert.equal(badSignal.status, 'FAIL');
  const codes = new Set(badSignal.findings.map((f) => f.code));
  assert.ok(codes.has('SLOW_WARMUP_HOOK'));
  assert.ok(codes.has('ENGAGEMENT_BAIT'));
  assert.ok(codes.has('UNRECOGNIZED_TARGET_SIGNAL'));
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

test('audits multi-post batches cleanly via API and CLI stdin', () => {
  const batch = [
    {
      key: 'ig0930',
      platform: 'instagram',
      surface: 'reels',
      archetype: 'short_video',
      hook: '1.5M euros approved for Contrada Monachella sewer network',
      hook_seconds: 1.3,
      aspect_ratio: '9:16',
      original_asset: true,
      target_signals: ['watch_time', 'dm_send'],
      group_chat_pitch: 'Funding approved for our area',
    },
    {
      key: 'fb1330',
      platform: 'facebook',
      surface: 'reels',
      archetype: 'short_video',
      hook: 'Five afternoon updates across Ragusa province',
      hook_seconds: 1.4,
      aspect_ratio: '16:9',
      original_asset: true,
      target_signals: ['watch_time', 'share'],
      group_chat_pitch: 'Afternoon local digest',
    },
  ];
  const res = auditBatch(batch);
  assert.equal(res.mode, 'batch');
  assert.equal(res.status, 'FAIL');
  assert.equal(res.total, 2);
  assert.equal(res.passed, 1);
  assert.equal(res.failed, 1);
  assert.equal(res.results[0].id, 'ig0930');
  assert.equal(res.results[1].id, 'fb1330');

  let exitCode = 0;
  try {
    execFileSync('node', [CLI, '--json'], {
      input: JSON.stringify({ drafts: batch }),
      encoding: 'utf8',
      stdio: 'pipe',
    });
  } catch (err) {
    exitCode = err.status;
    const parsed = JSON.parse(err.stdout);
    assert.equal(parsed.mode, 'batch');
    assert.equal(parsed.status, 'FAIL');
    assert.equal(parsed.failed, 1);
  }
  assert.equal(exitCode, 1);
});

test('CLI runs cleanly on example fixtures AND when invoked through a symlink', () => {
  for (const fixture of ['x-monograph.json', 'ig-reel-news.json', 'linkedin-editorial.json']) {
    const out = execFileSync('node', [CLI, '--input', join(ROOT, 'examples', fixture), '--json'], {
      encoding: 'utf8',
    });
    const parsed = JSON.parse(out);
    assert.equal(parsed.status, 'PASS', `Expected PASS for ${fixture}`);
  }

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

  // Verify harness symlink invocation does NOT silently exit 0
  const linkDir = mkdtempSync(join(tmpdir(), 'smeagol-symlink-test-'));
  try {
    const linkedRoot = join(linkDir, 'smeagol-link');
    symlinkSync(ROOT, linkedRoot);
    const linkedCli = join(linkedRoot, 'scripts', 'preflight-audit.mjs');

    let symExit = 0;
    try {
      execFileSync('node', [linkedCli, '--input', join(ROOT, 'examples', 'bad-ragebait-repost.json'), '--json'], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      symExit = err.status;
      const parsed = JSON.parse(err.stdout);
      assert.equal(parsed.status, 'FAIL');
      assert.ok(parsed.summary.fail >= 5);
    }
    assert.equal(symExit, 1, 'Symlinked CLI must exit 1 on FAIL, never silently exit 0');
  } finally {
    rmSync(linkDir, { recursive: true, force: true });
  }
});
