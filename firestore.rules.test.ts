import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BLUEPRINT_LIMITS,
  buildCampaignDocWrite,
  buildCustomWorldDocWrite,
  buildReaderSettingsWrite,
  buildUserProfileWrite,
  sanitizeDocId,
  stripUndefinedDeep,
} from './lib/firebase/payload-sanitizer';
import { buildSeedCampaigns, DEFAULT_SETTINGS } from './lib/storage';

const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
const blueprint = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8'));

test('firestore.rules enforces Global Safety Net and Eight Pillars invariants', () => {
  assert.match(rulesText, /rules_version = '2';/);
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rulesText, /function hasValidUserParent\(userId\)/);
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);
  assert.match(rulesText, /get\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)\.data\.ownerId == request\.auth\.uid/);
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesText, /existing\(\)\.status != 'completed'/);
  assert.match(rulesText, /allow list: if isSignedIn\(\) &&\s*isOwner\(userId\) &&\s*resource\.data\.ownerId == request\.auth\.uid;/);
  assert.doesNotMatch(rulesText, /allow (read|get|list):\s*if isSignedIn\(\);/);
});

test('firebase-blueprint.json covers every Firestore path defined in firestore.rules', () => {
  const expectedPaths = [
    '/users/{userId}',
    '/users/{userId}/settings/{settingId}',
    '/users/{userId}/campaigns/{campaignId}',
    '/users/{userId}/customWorlds/{worldId}',
  ];
  for (const p of expectedPaths) {
    assert.ok(blueprint.firestore[p], `Missing blueprint path: ${p}`);
  }
  assert.ok(!('email' in blueprint.entities.UserProfile.properties), 'No PII email stored in UserProfile');
});

test('Dirty Dozen payload sanitizer blocks ID poisoning, string overflow, shadow fields, and undefined values', () => {
  const poisonedId = sanitizeDocId('../../../etc/passwd?drop=1', 'cmp');
  assert.match(poisonedId, BLUEPRINT_LIMITS.idPattern);
  assert.ok(poisonedId.length <= BLUEPRINT_LIMITS.idMaxLength);

  const profile = buildUserProfileWrite('uid_123', 'A'.repeat(400), 'https://example.com/' + 'x'.repeat(900));
  assert.equal(profile.ownerId, 'uid_123');
  assert.equal(profile.displayName.length, BLUEPRINT_LIMITS.displayNameMaxLength);
  assert.equal(profile.photoURL?.length, BLUEPRINT_LIMITS.photoURLMaxLength);

  const badSettings = buildReaderSettingsWrite('uid_123', {
    ...DEFAULT_SETTINGS,
    fontSize: 999,
    lineHeight: 12,
    preferredModel: 'm'.repeat(300) as typeof DEFAULT_SETTINGS.preferredModel,
  });
  assert.equal(badSettings.fontSize, BLUEPRINT_LIMITS.fontSizeMax);
  assert.equal(badSettings.lineHeight, BLUEPRINT_LIMITS.lineHeightMax);
  assert.equal(badSettings.preferredModel.length, BLUEPRINT_LIMITS.preferredModelMaxLength);

  const seed = buildSeedCampaigns()[0];
  const hugeCampaign = {
    ...seed,
    title: 'T'.repeat(500),
    chapter: 5000,
    turnCount: 0,
    customScenarioPremise: undefined,
    messages: Array.from({ length: 260 }, (_, idx) => ({
      ...seed.messages[0],
      id: `m_${idx}`,
    })),
  };
  const docWrite = buildCampaignDocWrite('uid_123', hugeCampaign);
  assert.equal(docWrite.title.length, BLUEPRINT_LIMITS.campaignTitleMaxLength);
  assert.equal(docWrite.chapter, 999);
  assert.equal(docWrite.turnCount, 1);
  assert.equal(docWrite.payload.messages.length, BLUEPRINT_LIMITS.maxMessages);
  assert.equal('customScenarioPremise' in docWrite.payload, false);

  const worldWrite = buildCustomWorldDocWrite('uid_123', {
    id: 'bad/id!*',
    name: 'W'.repeat(250),
    tagline: 'G'.repeat(500),
    genre: 'High Fantasy',
    description: 'D'.repeat(4000),
    baseUniverseId: 'slime',
    powerSystemName: 'Runes',
    regions: ['Capital'],
    factions: ['Guild'],
    scenarios: [],
    createdAt: new Date().toISOString(),
  });
  assert.match(worldWrite.id, BLUEPRINT_LIMITS.idPattern);
  assert.equal(worldWrite.name.length, BLUEPRINT_LIMITS.worldNameMaxLength);
  assert.equal(worldWrite.tagline.length, BLUEPRINT_LIMITS.worldTaglineMaxLength);
  assert.equal(worldWrite.description.length, BLUEPRINT_LIMITS.worldDescriptionMaxLength);

  const cleaned = stripUndefinedDeep({ a: 1, b: undefined, nested: { ok: true, drop: undefined } });
  assert.deepEqual(cleaned, { a: 1, nested: { ok: true } });
});
