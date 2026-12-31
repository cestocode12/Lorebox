import type { Campaign, CharacterProfile, CustomWorld, DifficultyId, GameModeId, ReaderSettings, UniverseId } from './types';
import { getUniverse } from './universes';
import { createBaseAttributes } from './engines/character-engine';
import { formatWorldClock } from './engines/timeline-engine';
import { getDefaultPortrait, getLocationSubAreas } from './engines/campaign-progression';
import { resolveStartingLocationNpcIds } from './engines/npc-rank-engine';

const CAMPAIGNS_KEY = 'lorebox_campaigns_v2';
const SETTINGS_KEY = 'lorebox_settings_v1';
const DRAFT_KEY = 'lorebox_creator_draft_v2';
const CUSTOM_WORLDS_KEY = 'lorebox_custom_worlds_v1';

export const DEFAULT_SETTINGS: ReaderSettings = {
  fontFamily: 'lora',
  fontSize: 16,
  lineHeight: 1.72,
  readingWidth: 'balanced',
  responseLength: 'standard',
  reducedMotion: false,
  reducedTransparency: false,
  showMechanics: true,
  spoilerFilter: 'balanced',
  preferredModel: 'z-ai/glm-5.3:free',
  distractionFree: false,
};

export function createStarterCampaign(params: {
  universeId: UniverseId;
  scenarioId?: string;
  eraId?: string;
  mode?: GameModeId;
  difficulty?: DifficultyId;
  narrationMode?: Campaign['narrationMode'];
  companionIds?: string[];
  customPremise?: string;
  character: CharacterProfile;
  title?: string;
}): Campaign {
  const universe = getUniverse(params.universeId);
  const era = universe.eras.find((e) => e.id === params.eraId) ?? universe.eras[0];
  const scenario =
    universe.scenarios.find((s) => s.id === params.scenarioId) ??
    universe.scenarios.find((s) => s.eraId === era.id) ??
    universe.scenarios[0];

  const clock = {
    year: params.universeId === 'dxd' ? 2026 : params.universeId === 'misfit' ? 2000 : 1,
    month: 4,
    day: 1,
    hour: 16,
    minute: 30,
    season: 'Spring' as const,
    eraLabel: era.title,
  };

  const branchId = 'branch_canon_main';
  const now = new Date().toISOString();
  const campaignId = `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const location = universe.locations.find((l) => l.id === scenario.locationId) ?? universe.locations[0];
  const mergedPresentNpcs = resolveStartingLocationNpcIds(
    params.universeId,
    location.id,
    scenario.presentNpcIds
  );
  const subAreas = getLocationSubAreas(location.id, location.name);
  const openingNarrative = params.customPremise?.trim()
    ? `${params.customPremise.trim()}\n\nAround you in **${location.name}**, the air hums with unmistakable energy as familiar presences turn to gauge your resolve.`
    : scenario.openingText;

  const relationships = mergedPresentNpcs
    .map((id) => universe.npcs.find((n) => n.id === id))
    .filter((n): n is NonNullable<typeof n> => Boolean(n))
    .map((npc) => ({
      npcId: npc.id,
      npcName: npc.name,
      category:
        npc.initialRelation === 'Mentor'
          ? ('Mentor' as const)
          : npc.initialRelation === 'Rival'
          ? ('Rival' as const)
          : npc.initialRelation === 'Hostile'
          ? ('Enemy' as const)
          : ('Acquaintance' as const),
      trust: npc.initialRelation === 'Ally' ? 25 : npc.initialRelation === 'Hostile' ? -30 : 5,
      respect: npc.initialRelation === 'Ally' ? 20 : 10,
      loyalty: npc.initialRelation === 'Ally' ? 15 : 0,
      fear: 0,
      suspicion: npc.initialRelation === 'Wary' ? 25 : npc.initialRelation === 'Hostile' ? 40 : 5,
      familiarity: 15,
      notes: npc.canonRole,
      lastInteraction: formatWorldClock(clock),
      knownFacts: [`Encountered ${params.character.name} at ${location.name}.`],
    }));

  const specialState =
    params.universeId === 'slime'
      ? {
          settlementName: 'Tempest Frontier Post',
          population: 120,
          food: 72,
          defense: 58,
          stability: 84,
          magicResearch: 40,
          namedFollowers: ['Rigur'],
        }
      : params.universeId === 'misfit'
      ? {
          academyClass: 'Class 3-2 (Misfits)',
          studentRank: 'Unreadable / Misfit',
          sourceStability: 94,
          academicPoints: 120,
          investigations: ['Who altered the records of the Demon King?'],
        }
      : {
          peerageName: 'Crimson Rook Cell',
          peerageRank: 'Low-Class Devil',
          evilPiecesUsed: { King: ['Rias Gremory'], Queen: ['Akeno Himejima'], Knight: ['Yuuto Kiba'], Rook: ['Koneko Toujou'], Bishop: ['Asia Argento'] },
          ratingWins: 0,
          ratingLosses: 0,
          sacredGearSync: 32,
        };

  return {
    id: campaignId,
    title: params.title?.trim() || `${scenario.title}`,
    universeId: params.universeId,
    mode: params.mode ?? 'story',
    difficulty: params.difficulty ?? scenario.difficulty,
    eraId: era.id,
    activeArcId: scenario.arcId,
    completedCanonEventIds: [],
    activeBranchId: branchId,
    branches: [
      {
        id: branchId,
        name: 'Canon Timeline',
        parentBranchId: null,
        forkMessageId: null,
        createdAt: now,
        description: `Primary chronicle beginning in ${era.title}.`,
      },
    ],
    checkpoints: [],
    character: {
      ...params.character,
      portraitUrl: params.character.portraitUrl || getDefaultPortrait(params.universeId),
    },
    currentLocationId: location.id,
    currentSubArea: subAreas[0]?.name ?? location.name,
    visitedLocationIds: [location.id],
    currentSceneTitle: scenario.title,
    currentObjective: scenario.startingObjective,
    presentNpcIds: mergedPresentNpcs,
    companionIds: params.companionIds ?? [],
    narrationMode: params.narrationMode ?? 'immersive',
    customScenarioPremise: params.customPremise?.trim() || undefined,
    chapter: 1,
    turnCount: 1,
    clock,
    messages: [
      {
        id: `msg_open_${campaignId}`,
        turnNumber: 1,
        chapter: 1,
        role: 'narrator',
        text: openingNarrative,
        dialogue: [],
        suggestedActions: [
          'Speak calmly and introduce yourself',
          'Observe the aura and magic around the room',
          'Ask what threatens this era next',
          'Step forward with your signature power ready',
        ],
        events: [`Entered ${era.title}`, `Location: ${location.name}`],
        storyDate: formatWorldClock(clock),
        location: location.name,
        createdAt: now,
      },
    ],
    memories: [
      {
        id: `mem_id_${campaignId}`,
        campaignId,
        branchId,
        layer: 'permanent_identity',
        title: `${params.character.name} — Core Identity`,
        summary: `${params.character.race} (${params.character.origin}). ${params.character.motivation}. Hidden secret: ${params.character.hiddenIdentity || 'None yet'}.`,
        storyDate: formatWorldClock(clock),
        chapter: 1,
        location: location.name,
        participants: [params.character.name],
        importance: 10,
        emotionalWeight: 7,
        pinned: true,
        invalidated: false,
        visibility: 'player',
        createdAt: now,
      },
      {
        id: `mem_arc_${campaignId}`,
        campaignId,
        branchId,
        layer: 'narrative',
        title: `Storyline Anchor: ${era.title}`,
        summary: scenario.premise,
        storyDate: formatWorldClock(clock),
        chapter: 1,
        location: location.name,
        participants: relationships.map((r) => r.npcName),
        importance: 9,
        emotionalWeight: 6,
        pinned: true,
        invalidated: false,
        visibility: 'public',
        unresolved: true,
        createdAt: now,
      },
    ],
    relationships,
    quests: [
      {
        id: `q_main_${campaignId}`,
        title: scenario.title,
        type: 'Main Canon',
        status: 'Active',
        issuer: 'Canon Storyline',
        description: scenario.startingObjective,
        objectives: [
          { id: 'obj_1', text: scenario.startingObjective, done: false },
          { id: 'obj_2', text: 'Establish rapport or rivalry with key cast members', done: false },
        ],
        reward: '+150 XP · Story Milestone · Reputation',
        arcId: scenario.arcId,
      },
    ],
    divergences: [],
    specialState,
    lastPlayedAt: now,
    createdAt: now,
  };
}

export function buildSeedCampaigns(): Campaign[] {
  const slime = getUniverse('slime');
  const misfit = getUniverse('misfit');

  const slimeChar: CharacterProfile = {
    id: 'ch_seed_slime',
    universeId: 'slime',
    path: 'custom',
    name: 'Kaelen Mire',
    alias: 'Azure Tactician',
    title: 'Tempest Envoy',
    pronouns: 'he/him',
    age: '22',
    origin: 'Otherworlder',
    race: 'Kijin',
    bloodline: 'Drift Lineage',
    background: 'Scholar',
    alignment: 'Neutral',
    personality: ['Calculating', 'Calm', 'Loyal'],
    motivation: 'Build a sovereign refuge free of royal greed',
    values: 'Protect allies, honor sworn words',
    appearance: 'Sharp obsidian hair, pale turquoise eyes, dark travelers mantle.',
    clothing: 'Magisteel-trimmed dark coat',
    voiceStyle: 'Measured, polite, dryly humorous',
    faction: 'Jura Tempest Federation',
    hiddenIdentity: 'Retains hazy memories of a fallen empire strategist.',
    backstory: 'Summoned near the edge of the Great Jura Forest before stumbling onto the rising monster town.',
    startingObjective: 'Secure Tempest’s northern border ahead of Farmus.',
    storyPerspective: 'Second person',
    primaryPowerName: 'Analytical Mind',
    elementalAffinity: 'Void / Wind',
    weaknesses: ['High magicule draw during sustained barriers'],
    baseAttributes: { ...createBaseAttributes(12), intelligence: 16, magicPower: 15, magicControl: 16 },
    resources: [
      { key: 'hp', label: 'Health', current: 112, max: 120, color: '#54d6a0' },
      { key: 'magicules', label: 'Magicules', current: 148, max: 180, color: '#38dcc4' },
      { key: 'stamina', label: 'Stamina', current: 86, max: 100, color: '#48b8ff' },
    ],
    abilities: slime.starterAbilities.map((a, idx) => ({ ...a, checkBonus: 80 + idx * 10 })),
    learnableAbilities: [
      {
        id: 'ab_learn_spatial',
        name: 'Spatial Motion',
        classification: 'Extra Skill',
        rarity: 'Rare',
        element: 'Space',
        description: 'Step instantaneously between explored coordinates within Jura Forest.',
        resourceType: 'magicules',
        cost: 28,
        cooldown: 2,
        currentCooldown: 0,
        mastery: 15,
        checkBonus: 90,
        weakness: 'Disrupted by spatial interference barriers.',
        techniques: [],
      },
    ],
    skills: [
      { id: 'sk_sl_0', name: 'Swordsmanship', category: 'POWER', rank: 'Adept', level: 5, xp: 85, xpToNext: 160 },
      { id: 'sk_sl_1', name: 'Shadow Step', category: 'SPEED', rank: 'Apprentice', level: 4, xp: 60, xpToNext: 140 },
      { id: 'sk_sl_2', name: 'Magic Sense', category: 'INTELLIGENCE', rank: 'Expert', level: 7, xp: 110, xpToNext: 220 },
      { id: 'sk_sl_3', name: 'Diplomacy', category: 'COOPERATIVENESS', rank: 'Adept', level: 5, xp: 45, xpToNext: 160 },
      { id: 'sk_sl_4', name: 'Magicule Endurance', category: 'ENDURANCE', rank: 'Apprentice', level: 4, xp: 75, xpToNext: 140 },
    ],
    inventory: slime.starterItems,
    traits: [
      { id: 'tr_s1', name: 'Kijin Bloodline', category: 'SPECIES', description: 'Evolved ogre vessel channeling elemental flame and fierce combat instincts.', bonuses: [{ label: 'Strength', delta: 3 }, { label: 'Agility', delta: 2 }], unlocked: true },
      { id: 'tr_s2', name: 'Otherworlder Soul', category: 'ORIGIN', description: 'Cross-world traveler whose resolute soul crystallized a Unique Skill.', bonuses: [{ label: 'Intelligence', delta: 3 }, { label: 'Potential', delta: 4 }], unlocked: true },
      { id: 'tr_s3', name: 'Federation Envoy', category: 'PATH', description: 'Trusted negotiator carrying Tempest’s crest across border citadels.', bonuses: [{ label: 'Charisma', delta: 2 }, { label: 'Magicules', delta: 20 }], unlocked: true },
      { id: 'tr_s4', name: 'Analytical Mind', category: 'UNIQUE SKILL', description: 'Rapid parallel processing of combat rhythms, magic formulas, and trade leverage.', bonuses: [{ label: 'Magic Control', delta: 3 }], unlocked: true },
    ],
    unlockableTraits: [
      { id: 'tr_su1', name: 'Dragon’s Favor', category: 'GIFT OF THE WORLD', description: 'Veldora’s lingering storm resonance bolsters your magicule recovery.', bonuses: [{ label: 'Magic Power', delta: 3 }, { label: 'Magicules', delta: 30 }], unlocked: false },
      { id: 'tr_su2', name: 'Demon Lord Seed', category: 'INNER POWER', description: 'Awaken the dormant sovereign seed sleeping beneath your soul corridor.', bonuses: [{ label: 'Potential', delta: 4 }, { label: 'Willpower', delta: 3 }], unlocked: false },
    ],
    portraitUrl: '/images/portrait-slime.jpg',
    gender: 'Male',
    voicePreset: 'composed',
    monogram: 'KM',
    accentHex: '#38dcc4',
    level: 4,
    xp: 220,
    xpToNextLevel: 300,
    levelUpChoicesPending: 2,
    existencePoints: 8420,
    reputation: 38,
    conditions: ['Composed'],
    titles: ['Forest Negotiator'],
    currency: 240,
    currencyLabel: 'Gold Coins',
    createdAt: '2026-12-20T09:00:00Z',
  };

  const misfitChar: CharacterProfile = {
    id: 'ch_seed_misfit',
    universeId: 'misfit',
    path: 'custom',
    name: 'Selene Veyr',
    alias: 'Pale Sigil',
    title: 'Academy Anomaly',
    pronouns: 'she/her',
    age: '16',
    origin: 'Reincarnated',
    race: 'Hybrid Demon',
    bloodline: 'Forgotten House Veyr',
    background: 'Scholar',
    alignment: 'Anti-hero',
    personality: ['Fearless', 'Observant', 'Strategic'],
    motivation: 'Uncover who erased her family’s magic from Dilhade history',
    values: 'Truth over royal pedigree',
    appearance: 'Silver braid, violet-rimmed eyes glowing faintly when reading formulas.',
    clothing: 'Demon King Academy uniform with crimson sash',
    voiceStyle: 'Crisp, quietly confident',
    faction: 'Team Anos & Fan Union',
    hiddenIdentity: 'Carries fragments of a 2,000-year-old barrier source.',
    backstory: 'Enrolled beside the Necron twins after shattering the measurement crystal.',
    startingObjective: 'Survive pureblood challenges and protect House Necron.',
    storyPerspective: 'Second person',
    primaryPowerName: 'Magic Eyes of Ruin',
    elementalAffinity: 'Destruction / Ice',
    weaknesses: ['Overloading eyes strains source stability'],
    baseAttributes: { ...createBaseAttributes(11), magicPower: 16, perception: 15, willpower: 14 },
    resources: [
      { key: 'hp', label: 'Health', current: 100, max: 100, color: '#54d6a0' },
      { key: 'source', label: 'Magic Source', current: 160, max: 180, color: '#e84868' },
      { key: 'stability', label: 'Source Stability', current: 94, max: 100, color: '#9b7dff' },
    ],
    abilities: misfit.starterAbilities.map((a, idx) => ({ ...a, checkBonus: 85 + idx * 8 })),
    skills: [
      { id: 'sk_mf_0', name: 'Ancient Spellcraft', category: 'INTELLIGENCE', rank: 'Adept', level: 6, xp: 90, xpToNext: 180 },
      { id: 'sk_mf_1', name: 'Magic Swordsmanship', category: 'POWER', rank: 'Apprentice', level: 4, xp: 55, xpToNext: 140 },
      { id: 'sk_mf_2', name: 'Source Stabilization', category: 'ENDURANCE', rank: 'Adept', level: 5, xp: 70, xpToNext: 160 },
    ],
    inventory: misfit.starterItems,
    traits: [
      { id: 'tr_m1', name: 'Hybrid Demon', category: 'SPECIES', description: 'Adaptive modern source defying pureblood expectations.', bonuses: [{ label: 'Intelligence', delta: 3 }, { label: 'Willpower', delta: 3 }], unlocked: true },
      { id: 'tr_m2', name: 'Magic Eyes of Ruin', category: 'UNIQUE SKILL', description: 'Crimson ocular geometry that destabilizes lesser spells on sight.', bonuses: [{ label: 'Magic Power', delta: 4 }, { label: 'Perception', delta: 2 }], unlocked: true },
    ],
    unlockableTraits: [
      { id: 'tr_mu1', name: 'Unreadable Source', category: 'INNER POWER', description: 'Shatter standard measurement crystals and conceal your true depth.', bonuses: [{ label: 'Potential', delta: 4 }], unlocked: false },
    ],
    portraitUrl: '/images/portrait-misfit.jpg',
    gender: 'Female',
    voicePreset: 'composed',
    monogram: 'SV',
    accentHex: '#e84868',
    level: 3,
    xp: 140,
    xpToNextLevel: 260,
    levelUpChoicesPending: 1,
    existencePoints: 7150,
    reputation: 24,
    conditions: ['Focused'],
    titles: ['Unreadable Source'],
    currency: 310,
    currencyLabel: 'Dilhade Marks',
    createdAt: '2026-12-22T14:00:00Z',
  };

  return [
    createStarterCampaign({
      universeId: 'slime',
      scenarioId: 'sl_sc_2',
      eraId: 'era_tempest',
      mode: 'story',
      difficulty: 'balanced',
      character: slimeChar,
      title: 'Chronicle of the Azure Envoy',
    }),
    createStarterCampaign({
      universeId: 'misfit',
      scenarioId: 'mf_sc_1',
      eraId: 'era_enrollment',
      mode: 'canon_adjacent',
      difficulty: 'balanced',
      character: misfitChar,
      title: 'The Shattered Crystal of Delsgade',
    }),
  ];
}

export function loadCampaigns(): Campaign[] {
  if (typeof window === 'undefined') return buildSeedCampaigns();
  try {
    const raw = window.localStorage.getItem(CAMPAIGNS_KEY);
    if (!raw) {
      const seeded = buildSeedCampaigns();
      window.localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Campaign[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : buildSeedCampaigns();
  } catch {
    return buildSeedCampaigns();
  }
}

export function saveCampaigns(campaigns: Campaign[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(campaigns));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): ReaderSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<ReaderSettings>) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ReaderSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function saveCreatorDraft(draft: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore
  }
}

export function loadCreatorDraft<T>(): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function loadCustomWorlds(): CustomWorld[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_WORLDS_KEY);
    return raw ? (JSON.parse(raw) as CustomWorld[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomWorlds(worlds: CustomWorld[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_WORLDS_KEY, JSON.stringify(worlds));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportCampaignToMarkdown(campaign: Campaign): string {
  const universe = getUniverse(campaign.universeId);
  const header = [
    `# ${campaign.title}`,
    `**Universe:** ${universe.name}`,
    `**Character:** ${campaign.character.name} (${campaign.character.race} · ${campaign.character.faction})`,
    `**Chapter:** ${campaign.chapter} · **Timeline:** ${campaign.branches.find((b) => b.id === campaign.activeBranchId)?.name ?? 'Main'}`,
    '',
    '---',
    '',
  ].join('\n');

  const body = campaign.messages
    .map((m) => {
      if (m.role === 'player') {
        return `> **[${(m.inputMode ?? 'act').toUpperCase()}] ${campaign.character.name}:** ${m.text}`;
      }
      if (m.role === 'system') {
        return `*${m.text}*`;
      }
      const dialogue = m.dialogue?.length
        ? '\n\n' + m.dialogue.map((d) => `**${d.speaker}:** "${d.text}"`).join('\n\n')
        : '';
      return `### Chapter ${m.chapter} · ${m.location}\n\n${m.text}${dialogue}`;
    })
    .join('\n\n---\n\n');

  return header + body;
}
