import type { Campaign, CustomWorld, ReaderSettings, UniverseId } from '../types';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  displayNameMaxLength: 100,
  photoURLMaxLength: 500,
  preferredModelMaxLength: 120,
  campaignTitleMaxLength: 160,
  characterNameMaxLength: 100,
  characterRaceMaxLength: 100,
  sceneTitleMaxLength: 160,
  isoDateMaxLength: 40,
  worldNameMaxLength: 120,
  worldTaglineMaxLength: 240,
  worldDescriptionMaxLength: 2000,
  fontSizeMin: 12,
  fontSizeMax: 28,
  lineHeightMin: 1.2,
  lineHeightMax: 2.5,
  maxMessages: 200,
  maxMemories: 150,
  maxCheckpoints: 15,
  maxBranches: 20,
  maxRelationships: 100,
  maxQuests: 50,
  maxDivergences: 50,
  maxPresentNpcs: 20,
  maxCompanions: 10,
  maxVisitedLocations: 60,
  maxCompletedEvents: 100,
  maxAssistantMessages: 80,
  maxWorldLoreEntries: 60,
  maxWorldScenarios: 25,
} as const;

const ALLOWED_UNIVERSES: ReadonlySet<UniverseId> = new Set(['slime', 'misfit', 'dxd']);
const ALLOWED_FONTS = new Set<ReaderSettings['fontFamily']>(['lora', 'sans', 'mono']);
const ALLOWED_WIDTHS = new Set<ReaderSettings['readingWidth']>(['narrow', 'balanced', 'wide']);
const ALLOWED_LENGTHS = new Set<ReaderSettings['responseLength']>(['quick', 'standard', 'detailed', 'cinematic']);
const ALLOWED_SPOILERS = new Set<ReaderSettings['spoilerFilter']>(['strict', 'balanced', 'all']);

export function sanitizeDocId(raw: string, fallbackPrefix = 'doc'): string {
  const cleaned = (raw || '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, BLUEPRINT_LIMITS.idMaxLength);
  if (cleaned.length > 0 && BLUEPRINT_LIMITS.idPattern.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now()}`.slice(0, BLUEPRINT_LIMITS.idMaxLength);
}

export function clampString(value: unknown, maxLength: number, fallback = ''): string {
  const str = typeof value === 'string' ? value.trim() : '';
  const base = str.length > 0 ? str : fallback;
  return base.slice(0, maxLength);
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(min, Math.min(max, num));
}

export function stripUndefinedDeep<T>(input: T): T {
  if (Array.isArray(input)) {
    return input
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (input !== null && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return input;
}

export function buildUserProfileWrite(
  uid: string,
  displayName: string | null | undefined,
  photoURL: string | null | undefined
) {
  const ownerId = sanitizeDocId(uid, 'user');
  const safeDisplayName = clampString(displayName, BLUEPRINT_LIMITS.displayNameMaxLength, 'LoreBox Chronicler');
  const safePhoto =
    typeof photoURL === 'string' && photoURL.trim().length > 0
      ? photoURL.trim().slice(0, BLUEPRINT_LIMITS.photoURLMaxLength)
      : undefined;

  return safePhoto
    ? { ownerId, displayName: safeDisplayName, photoURL: safePhoto }
    : { ownerId, displayName: safeDisplayName };
}

export function buildReaderSettingsWrite(uid: string, settings: ReaderSettings) {
  return {
    ownerId: sanitizeDocId(uid, 'user'),
    fontFamily: ALLOWED_FONTS.has(settings.fontFamily) ? settings.fontFamily : 'lora',
    fontSize: clampNumber(settings.fontSize, BLUEPRINT_LIMITS.fontSizeMin, BLUEPRINT_LIMITS.fontSizeMax, 16),
    lineHeight: clampNumber(
      settings.lineHeight,
      BLUEPRINT_LIMITS.lineHeightMin,
      BLUEPRINT_LIMITS.lineHeightMax,
      1.72
    ),
    readingWidth: ALLOWED_WIDTHS.has(settings.readingWidth) ? settings.readingWidth : 'balanced',
    responseLength: ALLOWED_LENGTHS.has(settings.responseLength) ? settings.responseLength : 'standard',
    reducedMotion: Boolean(settings.reducedMotion),
    reducedTransparency: Boolean(settings.reducedTransparency),
    showMechanics: Boolean(settings.showMechanics),
    spoilerFilter: ALLOWED_SPOILERS.has(settings.spoilerFilter) ? settings.spoilerFilter : 'balanced',
    preferredModel: clampString(
      settings.preferredModel,
      BLUEPRINT_LIMITS.preferredModelMaxLength,
      'z-ai/glm-5.3:free'
    ),
    distractionFree: Boolean(settings.distractionFree),
  };
}

export function buildCampaignDocWrite(uid: string, campaign: Campaign) {
  const id = sanitizeDocId(campaign.id, 'cmp');
  const ownerId = sanitizeDocId(uid, 'user');
  const universeId: UniverseId = ALLOWED_UNIVERSES.has(campaign.universeId) ? campaign.universeId : 'slime';
  const chapter = Math.round(clampNumber(campaign.chapter, 1, 999, 1));
  const turnCount = Math.round(clampNumber(campaign.turnCount, 1, 99999, 1));
  const characterLevel = Math.round(clampNumber(campaign.character?.level, 1, 999, 1));
  const title = clampString(campaign.title, BLUEPRINT_LIMITS.campaignTitleMaxLength, 'Untitled Chronicle');
  const characterName = clampString(campaign.character?.name, BLUEPRINT_LIMITS.characterNameMaxLength, 'Traveler');
  const characterRace = clampString(campaign.character?.race, BLUEPRINT_LIMITS.characterRaceMaxLength, 'Human');
  const currentSceneTitle = clampString(
    campaign.currentSceneTitle,
    BLUEPRINT_LIMITS.sceneTitleMaxLength,
    'Opening Scene'
  );
  const lastPlayedAt = clampString(
    campaign.lastPlayedAt,
    BLUEPRINT_LIMITS.isoDateMaxLength,
    new Date().toISOString()
  );

  const boundedCampaign: Campaign = stripUndefinedDeep({
    ...campaign,
    id,
    title,
    universeId,
    chapter,
    turnCount,
    currentSceneTitle,
    lastPlayedAt,
    messages: (campaign.messages ?? []).slice(-BLUEPRINT_LIMITS.maxMessages),
    memories: (campaign.memories ?? []).slice(0, BLUEPRINT_LIMITS.maxMemories),
    checkpoints: (campaign.checkpoints ?? []).slice(0, BLUEPRINT_LIMITS.maxCheckpoints),
    branches: (campaign.branches ?? []).slice(0, BLUEPRINT_LIMITS.maxBranches),
    relationships: (campaign.relationships ?? []).slice(0, BLUEPRINT_LIMITS.maxRelationships),
    quests: (campaign.quests ?? []).slice(0, BLUEPRINT_LIMITS.maxQuests),
    divergences: (campaign.divergences ?? []).slice(0, BLUEPRINT_LIMITS.maxDivergences),
    presentNpcIds: (campaign.presentNpcIds ?? []).slice(0, BLUEPRINT_LIMITS.maxPresentNpcs),
    companionIds: (campaign.companionIds ?? []).slice(0, BLUEPRINT_LIMITS.maxCompanions),
    visitedLocationIds: (campaign.visitedLocationIds ?? []).slice(0, BLUEPRINT_LIMITS.maxVisitedLocations),
    completedCanonEventIds: (campaign.completedCanonEventIds ?? []).slice(0, BLUEPRINT_LIMITS.maxCompletedEvents),
    assistantMessages: (campaign.assistantMessages ?? []).slice(-BLUEPRINT_LIMITS.maxAssistantMessages),
    undoStack: [],
  });

  return {
    id,
    ownerId,
    title,
    universeId,
    chapter,
    turnCount,
    status: 'active' as const,
    characterName,
    characterRace,
    characterLevel,
    currentSceneTitle,
    lastPlayedAt,
    payload: boundedCampaign,
  };
}

export function buildCustomWorldDocWrite(uid: string, world: CustomWorld) {
  const id = sanitizeDocId(world.id, 'world');
  const ownerId = sanitizeDocId(uid, 'user');
  const baseUniverseId: UniverseId = ALLOWED_UNIVERSES.has(world.baseUniverseId)
    ? world.baseUniverseId
    : 'slime';
  const name = clampString(world.name, BLUEPRINT_LIMITS.worldNameMaxLength, 'Forged Realm');
  const tagline = clampString(world.tagline, BLUEPRINT_LIMITS.worldTaglineMaxLength, '');
  const description = clampString(world.description, BLUEPRINT_LIMITS.worldDescriptionMaxLength, '');

  const boundedWorld: CustomWorld = stripUndefinedDeep({
    ...world,
    id,
    name,
    tagline,
    description,
    baseUniverseId,
    regions: (world.regions ?? []).slice(0, BLUEPRINT_LIMITS.maxWorldLoreEntries),
    factions: (world.factions ?? []).slice(0, BLUEPRINT_LIMITS.maxWorldLoreEntries),
    scenarios: (world.scenarios ?? []).slice(0, BLUEPRINT_LIMITS.maxWorldScenarios),
  });

  return {
    id,
    ownerId,
    name,
    tagline,
    description,
    baseUniverseId,
    payload: boundedWorld,
  };
}
