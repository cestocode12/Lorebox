import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieveRelevantMemories, canNpcsObserveInput } from './memory-engine';
import { createBaseAttributes, computeEffectiveAttributes, awardSkillXp } from './character-engine';
import { advanceWorldClock, forkCampaignBranch, createCheckpointSnapshot, restoreCampaignFromCheckpoint } from './timeline-engine';
import { resolveAbilityUse, tickCooldownsAndRegen } from './combat-engine';
import { getAllNpcs, UNIVERSES } from '../universes';
import type { Campaign, CharacterProfile, MemoryRecord } from '../types';

function makeChar(): CharacterProfile {
  return {
    id: 'ch_test',
    universeId: 'slime',
    path: 'custom',
    name: 'Kaelen Vance',
    alias: 'Drift',
    title: 'Wanderer',
    pronouns: 'he/him',
    age: '21',
    origin: 'Otherworlder',
    race: 'Kijin',
    bloodline: 'Unknown',
    background: 'Scholar',
    alignment: 'Neutral',
    personality: ['Calm'],
    motivation: 'Freedom',
    values: 'Honor promises',
    appearance: 'Silver hair',
    clothing: 'Dark coat',
    voiceStyle: 'Measured',
    faction: 'Jura Tempest Federation',
    hiddenIdentity: 'Former tactician',
    backstory: 'Awakened near Jura.',
    startingObjective: 'Meet Rimuru',
    storyPerspective: 'Second person',
    primaryPowerName: 'Void Step',
    elementalAffinity: 'Void',
    weaknesses: ['Low endurance'],
    baseAttributes: createBaseAttributes(10),
    resources: [
      { key: 'hp', label: 'Health', current: 100, max: 100, color: '#54d6a0' },
      { key: 'magicules', label: 'Magicules', current: 50, max: 100, color: '#38dcc4' },
    ],
    abilities: [
      {
        id: 'ab_1',
        name: 'Black Flame',
        classification: 'Extra',
        rarity: 'Extra',
        element: 'Fire',
        description: 'Dark fire',
        resourceType: 'magicules',
        cost: 30,
        cooldown: 2,
        currentCooldown: 0,
        mastery: 10,
        weakness: 'High cost',
        techniques: [],
      },
    ],
    skills: [{ id: 'sk_1', name: 'Swordsmanship', category: 'Combat', rank: 'Novice', level: 1, xp: 0, xpToNext: 100 }],
    inventory: [
      { id: 'it_1', name: 'Blade', category: 'Weapon', rarity: 'Rare', quantity: 1, equipped: true, description: 'Sharp', statBonuses: { strength: 5 } },
      { id: 'it_2', name: 'Ring', category: 'Accessory', rarity: 'Common', quantity: 1, equipped: false, description: 'Old', statBonuses: { intelligence: 4 } },
    ],
    monogram: 'KV',
    accentHex: '#38dcc4',
    level: 1,
    xp: 0,
    reputation: 10,
    conditions: [],
    titles: [],
    currency: 100,
    currencyLabel: 'Gold',
    createdAt: '2026-01-01T00:00:00Z',
  };
}

test('all three anime universes ship with massive 60+ NPC registries', () => {
  assert.ok(UNIVERSES.slime.npcs.length >= 60, `Expected >=60 slime NPCs, got ${UNIVERSES.slime.npcs.length}`);
  assert.ok(UNIVERSES.misfit.npcs.length >= 60, `Expected >=60 misfit NPCs, got ${UNIVERSES.misfit.npcs.length}`);
  assert.ok(UNIVERSES.dxd.npcs.length >= 60, `Expected >=60 dxd NPCs, got ${UNIVERSES.dxd.npcs.length}`);
  assert.ok(getAllNpcs().length >= 180);
});

test('effective attributes apply equipped items only without mutating base stats', () => {
  const c = makeChar();
  const eff = computeEffectiveAttributes(c);
  assert.equal(eff.strength, 15);
  assert.equal(eff.intelligence, 10); // unequipped ring ignored
  assert.equal(c.baseAttributes.strength, 10); // base untouched
});

test('skill mastery levels up cleanly and promotes rank', () => {
  const leveled = awardSkillXp({ id: 's', name: 'Stealth', category: 'Util', rank: 'Novice', level: 1, xp: 0, xpToNext: 100 }, 260);
  assert.ok(leveled.level >= 3);
  assert.equal(leveled.rank, 'Apprentice');
});

test('memory engine isolates branches, keeps pinned facts, and hides private thoughts from NPCs', () => {
  const memories: MemoryRecord[] = [
    {
      id: 'm1', campaignId: 'c1', branchId: 'main', layer: 'permanent_identity', title: 'Hidden Origin', summary: 'Came from Earth',
      storyDate: 'D1', chapter: 1, location: 'Cave', participants: ['Kaelen'], importance: 9, emotionalWeight: 6, pinned: true, invalidated: false, visibility: 'player', createdAt: '',
    },
    {
      id: 'm2', campaignId: 'c1', branchId: 'alt', layer: 'world', title: 'Alt War', summary: 'City burned in alt timeline',
      storyDate: 'D4', chapter: 2, location: 'Tempest', participants: ['Rimuru'], importance: 10, emotionalWeight: 9, pinned: false, invalidated: false, visibility: 'public', createdAt: '',
    },
    {
      id: 'm3', campaignId: 'c1', branchId: 'main', layer: 'promise', title: 'Vow to Shuna', summary: 'Promised to guard the weaving hall',
      storyDate: 'D2', chapter: 1, location: 'Tempest Capital', participants: ['Shuna'], importance: 8, emotionalWeight: 7, pinned: false, invalidated: false, visibility: 'public', createdAt: '', unresolved: true,
    },
  ];

  const mainResults = retrieveRelevantMemories(memories, {
    inputText: 'Shuna weaving hall vow',
    activeBranchId: 'main',
    currentLocation: 'Tempest Capital',
    presentParticipants: ['Shuna'],
    currentChapter: 2,
  });
  assert.ok(mainResults.some((r) => r.memory.id === 'm1'));
  assert.ok(mainResults.some((r) => r.memory.id === 'm3'));
  assert.equal(mainResults.some((r) => r.memory.id === 'm2'), false); // branch isolated

  const npcVisible = retrieveRelevantMemories(
    memories,
    { inputText: 'origin', activeBranchId: 'main', currentLocation: 'Cave', presentParticipants: [], currentChapter: 1 },
    { excludePlayerPrivate: true }
  );
  assert.equal(npcVisible.some((r) => r.memory.id === 'm1'), false);
  assert.equal(canNpcsObserveInput('think'), false);
  assert.equal(canNpcsObserveInput('speak'), true);
});

test('combat engine enforces resource cost, cooldowns, and prevents double spend', () => {
  const c = makeChar();
  const first = resolveAbilityUse(c, 'ab_1');
  assert.equal(first.allowed, true);
  assert.equal(first.updatedCharacter.resources[1].current, 20);
  assert.equal(first.updatedCharacter.abilities[0].currentCooldown, 2);

  const second = resolveAbilityUse(first.updatedCharacter, 'ab_1');
  assert.equal(second.allowed, false); // blocked by cooldown

  const ticked = tickCooldownsAndRegen(first.updatedCharacter, 0.1);
  assert.equal(ticked.abilities[0].currentCooldown, 1);
  assert.equal(ticked.resources[1].current, 30);
});

test('timeline engine advances clock, snapshots checkpoints, restores state, and forks branches', () => {
  const nextClock = advanceWorldClock({ year: 1, month: 1, day: 30, hour: 23, minute: 50, season: 'Spring', eraLabel: 'Arc 1' }, 30);
  assert.equal(nextClock.month, 2);
  assert.equal(nextClock.day, 1);
  assert.equal(nextClock.hour, 0);
  assert.equal(nextClock.minute, 20);

  const camp: Campaign = {
    id: 'cp1',
    title: 'Test',
    universeId: 'slime',
    mode: 'story',
    difficulty: 'balanced',
    eraId: 'era_cave',
    activeArcId: 'slime_arc_1',
    completedCanonEventIds: [],
    activeBranchId: 'main',
    branches: [{ id: 'main', name: 'Main', parentBranchId: null, forkMessageId: null, createdAt: '', description: '' }],
    checkpoints: [],
    character: makeChar(),
    currentLocationId: 'sealed_cave',
    currentSceneTitle: 'Cave',
    currentObjective: 'Survive',
    presentNpcIds: ['veldora'],
    chapter: 1,
    turnCount: 1,
    clock: nextClock,
    messages: [
      { id: 'msg1', turnNumber: 1, chapter: 1, role: 'narrator', text: 'Opening', storyDate: 'D1', location: 'Cave', createdAt: '' },
      { id: 'msg2', turnNumber: 2, chapter: 1, role: 'player', text: 'Hello', storyDate: 'D1', location: 'Cave', createdAt: '' },
    ],
    memories: [{
      id: 'mem1', campaignId: 'cp1', branchId: 'main', layer: 'episodic', title: 'Met Veldora', summary: 'Spoke to dragon',
      storyDate: 'D1', chapter: 1, location: 'Cave', participants: ['Veldora'], importance: 8, emotionalWeight: 5, pinned: false, invalidated: false, visibility: 'public', createdAt: '',
    }],
    relationships: [],
    quests: [],
    divergences: [],
    specialState: {},
    lastPlayedAt: '',
    createdAt: '',
  };

  const chk = createCheckpointSnapshot(camp, 'Before boss', 'Safe save');
  const modified = { ...camp, chapter: 9 };
  const restored = restoreCampaignFromCheckpoint(modified, chk);
  assert.equal(restored.chapter, 1);

  const forked = forkCampaignBranch(camp, 'Alternate Pact', 'msg1', 'Fork test');
  assert.equal(forked.branches.length, 2);
  assert.equal(forked.messages.length, 1);
  assert.ok(forked.memories.some((m) => m.branchId === forked.activeBranchId));
});

test('15-step anime-specific character catalogs ship distinct canon systems and massive complete selections for all 3 anime', async () => {
  const { getWizardCatalog } = await import('../character-creation-data');
  const {
    createDefaultWizardDraft,
    randomizeWizardDraft,
    buildCharacterFromWizard,
    generateLevelUpChoices,
    applyLevelUpChoice,
    unlockCharacterTrait,
    learnCharacterAbility,
    pushUndoSnapshot,
    popUndoSnapshot,
    applyAssistantStatePatch,
  } = await import('./progression-engine');

  const slimeCat = getWizardCatalog('slime');
  const misfitCat = getWizardCatalog('misfit');
  const dxdCat = getWizardCatalog('dxd');

  // Every anime must have 11 anime-specific selection steps (+ Basics, Backstory, Portrait, Review = 15 total steps)
  assert.equal(slimeCat.selectionSteps.length, 11);
  assert.equal(misfitCat.selectionSteps.length, 11);
  assert.equal(dxdCat.selectionSteps.length, 11);

  // Step labels and IDs must be genuinely distinct per anime power system
  const slimeIds = slimeCat.selectionSteps.map((s) => s.id);
  const misfitIds = misfitCat.selectionSteps.map((s) => s.id);
  const dxdIds = dxdCat.selectionSteps.map((s) => s.id);
  assert.ok(slimeIds.includes('sl_naming') && slimeIds.includes('sl_unique_skill'));
  assert.ok(misfitIds.includes('mf_source') && misfitIds.includes('mf_eyes') && misfitIds.includes('mf_gyze'));
  assert.ok(dxdIds.includes('dx_piece') && dxdIds.includes('dx_clan') && dxdIds.includes('dx_sacred_gear'));

  // Massive complete canon selections (not 3-6 placeholders!)
  assert.ok(slimeCat.selectionSteps[0].options.length >= 20, `Expected >=20 Slime races, got ${slimeCat.selectionSteps[0].options.length}`);
  assert.ok(misfitCat.selectionSteps[0].options.length >= 18, `Expected >=18 Misfit races, got ${misfitCat.selectionSteps[0].options.length}`);
  assert.ok(dxdCat.selectionSteps[0].options.length >= 20, `Expected >=20 DxD races, got ${dxdCat.selectionSteps[0].options.length}`);
  assert.ok((slimeCat.selectionSteps.find((s) => s.id === 'sl_unique_skill')?.options.length ?? 0) >= 12);
  assert.ok((misfitCat.selectionSteps.find((s) => s.id === 'mf_spells')?.options.length ?? 0) >= 12);
  assert.ok((dxdCat.selectionSteps.find((s) => s.id === 'dx_sacred_gear')?.options.length ?? 0) >= 15);

  // Verify Slime custom 15-step aggregation
  const slimeDraft = createDefaultWizardDraft('slime');
  slimeDraft.name = 'Zion Mire';
  slimeDraft.selections.sl_race = ['sp_dragonoid'];
  slimeDraft.selections.sl_naming = ['nm_rimuru'];
  slimeDraft.selections.sl_rank = ['rk_seed'];
  slimeDraft.selections.sl_faction = ['fc_tempest'];
  slimeDraft.selections.sl_calling = ['cl_blade', 'cl_vanguard'];
  slimeDraft.selections.sl_extra_skills = ['ex_magic_sense', 'ex_thought_comm'];
  slimeDraft.selections.sl_unique_skill = ['us_predator'];
  slimeDraft.selections.sl_gear = ['gr_katana'];

  const built = buildCharacterFromWizard(slimeDraft);
  assert.equal(built.name, 'Zion Mire');
  assert.ok(built.race.includes('Dragonoid'), `Expected Dragonoid race, got ${built.race}`);
  assert.equal(built.faction, 'Jura Tempest Federation');
  assert.ok(built.baseAttributes.magicPower > 14, 'Expected stacked magic power bonuses');
  assert.ok((built.existencePoints ?? 0) >= 25000, 'Expected Dragonoid + Demon Lord Seed + Rimuru Naming EP surge');
  assert.ok((built.traits?.length ?? 0) >= 11, 'Expected traits from all 11 canon steps');
  assert.ok(built.abilities.some((a) => a.name.toLowerCase().includes('predation')), 'Expected Unique Skill granted');
  assert.ok(built.inventory.some((i) => i.equipped), 'Expected starting Magisteel gear equipped');
  assert.equal(built.levelUpChoicesPending, 1);

  // Verify Misfit & DxD randomized 15-step builds assemble cleanly with distinct abilities/relics
  const misfitBuilt = buildCharacterFromWizard(randomizeWizardDraft('misfit'));
  assert.ok((misfitBuilt.traits?.length ?? 0) >= 11);
  assert.ok(misfitBuilt.abilities.length >= 2);
  assert.ok(misfitBuilt.inventory.length >= 1);

  const dxdBuilt = buildCharacterFromWizard(randomizeWizardDraft('dxd'));
  assert.ok((dxdBuilt.traits?.length ?? 0) >= 11);
  assert.ok(dxdBuilt.abilities.length >= 2);
  assert.ok(dxdBuilt.inventory.length >= 1);

  // Level-up, unlock trait, learn ability, and Studio Mode undo
  const choices = generateLevelUpChoices(built);
  assert.equal(choices.length, 4);
  const upgraded = applyLevelUpChoice(built, choices[0]);
  assert.equal(upgraded.levelUpChoicesPending, 0);
  assert.equal(upgraded.baseAttributes.strength, built.baseAttributes.strength + 3);

  const firstUnlockable = upgraded.unlockableTraits?.[0];
  assert.ok(firstUnlockable);
  const withTrait = unlockCharacterTrait(upgraded, firstUnlockable.id);
  assert.equal(withTrait.traits?.length, (upgraded.traits?.length ?? 0) + 1);

  const firstLearnable = withTrait.learnableAbilities?.[0];
  assert.ok(firstLearnable);
  const withAbility = learnCharacterAbility(withTrait, firstLearnable.id);
  assert.equal(withAbility.abilities.length, withTrait.abilities.length + 1);

  const baseCamp: Campaign = {
    id: 'cp_studio',
    title: 'Studio Test',
    universeId: 'slime',
    mode: 'story',
    difficulty: 'balanced',
    eraId: 'era_tempest',
    activeArcId: 'slime_arc_2',
    completedCanonEventIds: [],
    activeBranchId: 'main',
    branches: [{ id: 'main', name: 'Main', parentBranchId: null, forkMessageId: null, createdAt: '', description: '' }],
    checkpoints: [],
    character: withAbility,
    currentLocationId: 'tempest_capital',
    currentSceneTitle: 'Tempest',
    currentObjective: 'Initial',
    presentNpcIds: ['rimuru'],
    chapter: 1,
    turnCount: 2,
    clock: { year: 1, month: 4, day: 1, hour: 12, minute: 0, season: 'Spring', eraLabel: 'Arc 2' },
    messages: [],
    memories: [],
    relationships: [],
    quests: [],
    divergences: [],
    specialState: {},
    lastPlayedAt: '',
    createdAt: '',
  };

  const withUndo = pushUndoSnapshot(baseCamp, 'Before Studio Patch');
  const patched = applyAssistantStatePatch(withUndo, {
    levelDelta: 1,
    currencyDelta: 150,
    grantItem: { name: 'Tempest Signet', category: 'Accessory', rarity: 'Epic' },
    setObjective: 'Attend Walpurgis',
  });
  assert.equal(patched.campaign.character.level, 2);
  assert.equal(patched.campaign.character.currency, 390);
  assert.equal(patched.campaign.currentObjective, 'Attend Walpurgis');
  assert.ok(patched.campaign.character.inventory.some((i) => i.name === 'Tempest Signet'));

  const undone = popUndoSnapshot(patched.campaign);
  assert.ok(undone);
  assert.equal(undone.restored.character.level, 1);
  assert.equal(undone.restored.currentObjective, 'Initial');
});

test('all universes hydrate verified official AniList portraits with zero legacy wikia hotlinks', () => {
  const allNpcs = getAllNpcs();
  const withAnilist = allNpcs.filter((n) => n.portraitUrl?.startsWith('https://s4.anilist.co/'));
  const withWikia = allNpcs.filter((n) => n.portraitUrl?.includes('wikia.nocookie.net'));
  assert.ok(withAnilist.length >= 100, `Expected >=100 official AniList portraits, got ${withAnilist.length}`);
  assert.equal(withWikia.length, 0, 'Expected zero wikia hotlinks');
});

test('lorebook retrieval engine injects world laws, keyword-matched arcs, and mentioned NPC dossiers', async () => {
  const { retrieveLorebookContext } = await import('./lorebook-engine');
  const camp: Campaign = {
    id: 'cp_lore',
    title: 'Lore Test',
    universeId: 'slime',
    mode: 'story',
    difficulty: 'balanced',
    eraId: 'era_walpurgis',
    activeArcId: 'slime_arc_4',
    completedCanonEventIds: [],
    activeBranchId: 'main',
    branches: [{ id: 'main', name: 'Main', parentBranchId: null, forkMessageId: null, createdAt: '', description: '' }],
    checkpoints: [],
    character: makeChar(),
    currentLocationId: 'walpurgis_hall',
    currentSceneTitle: 'Walpurgis Banquet',
    currentObjective: 'Confront Clayman',
    presentNpcIds: ['rimuru', 'milim'],
    chapter: 2,
    turnCount: 5,
    clock: { year: 1, month: 6, day: 12, hour: 19, minute: 0, season: 'Summer', eraLabel: 'Walpurgis' },
    messages: [],
    memories: [],
    relationships: [],
    quests: [],
    divergences: [],
    specialState: {},
    lastPlayedAt: '',
    createdAt: '',
  };

  const retrieved = retrieveLorebookContext(camp, 'I challenge Clayman in front of Guy Crimson and Diablo at Walpurgis');
  assert.ok(retrieved.entries.some((e) => e.alwaysInject), 'Expected alwaysInject World Law entry');
  assert.ok(retrieved.entries.some((e) => e.id === 'lb_sl_s2_walpurgis'), 'Expected Walpurgis canon arc entry');
  assert.ok(retrieved.matchedNpcs.some((n) => n.id === 'rimuru'), 'Expected present NPC Rimuru');
  assert.ok(retrieved.matchedNpcs.some((n) => n.id === 'diablo'), 'Expected mentioned NPC Diablo');
  assert.ok(retrieved.promptBlock.includes('ACTIVATED ANIME CANON LOREBOOK'));
});

test('npc-rank-engine accurately classifies F–SS ranks without false letter matches and locks starting location cast', async () => {
  const {
    inferNpcRank,
    normalizeNpcRank,
    groupNpcsByRank,
    resolveStartingLocationNpcIds,
    getRelationshipTier,
  } = await import('./npc-rank-engine');

  assert.equal(inferNpcRank({ powerClass: 'Civilian', tier: 'Supporting' }), 'F');
  assert.equal(inferNpcRank({ powerClass: 'Commoner merchant', tier: 'Supporting' }), 'F');
  assert.equal(inferNpcRank({ powerClass: 'Catastrophe', tier: 'Ancient' }), 'SS');
  assert.equal(inferNpcRank({ powerClass: 'Awakened Demon Lord', tier: 'Leader' }), 'S');
  assert.equal(inferNpcRank({ powerClass: 'Elite Knight', tier: 'Commander' }), 'A');
  assert.equal(inferNpcRank({ powerClass: 'Bandit Captain', tier: 'Supporting' }), 'B');
  assert.equal(inferNpcRank({ powerClass: 'Goblin scout', tier: 'Supporting' }), 'D');
  assert.equal(normalizeNpcRank('special s'), 'SS');
  assert.equal(normalizeNpcRank('A+ Rank'), 'A');
  assert.equal(getRelationshipTier(0, 0).label, 'Neutral');
  assert.equal(getRelationshipTier(70, 50).label, 'Ally');
  assert.equal(getRelationshipTier(-80, -40).label, 'Hostile');

  const startingIds = resolveStartingLocationNpcIds('slime', 'tempest_capital', ['rimuru', 'guy_crimson']);
  assert.ok(startingIds.length > 0);
  assert.ok(!startingIds.includes('guy_crimson'), 'Guy Crimson should not spawn inside Tempest capital');

  const grouped = groupNpcsByRank([
    { ...UNIVERSES.slime.npcs[0], rank: 'F' },
    { ...UNIVERSES.slime.npcs[1], rank: 'SS' },
    { ...UNIVERSES.slime.npcs[2], rank: 'A' },
  ]);
  assert.deepEqual(
    grouped.map((g) => g.rank),
    ['SS', 'A', 'F']
  );
});

test('ai-director-engine spawns ranked dynamic NPCs, updates ranks, respects permissions, and logs receipts', async () => {
  const { applyEngineStatePatch, DEFAULT_DIRECTOR_SETTINGS } = await import('./ai-director-engine');
  const camp: Campaign = {
    id: 'cp_dir',
    title: 'Director Test',
    universeId: 'slime',
    mode: 'open_world',
    difficulty: 'balanced',
    eraId: 'era_tempest',
    activeArcId: 'slime_arc_2',
    completedCanonEventIds: [],
    activeBranchId: 'main',
    branches: [{ id: 'main', name: 'Main', parentBranchId: null, forkMessageId: null, createdAt: '', description: '' }],
    checkpoints: [],
    character: makeChar(),
    currentLocationId: 'tempest_capital',
    currentSceneTitle: 'Tempest Plaza',
    currentObjective: 'Explore freely',
    presentNpcIds: ['rimuru'],
    chapter: 1,
    turnCount: 3,
    clock: { year: 1, month: 4, day: 1, hour: 12, minute: 0, season: 'Spring', eraLabel: 'Open' },
    messages: [],
    memories: [],
    relationships: [],
    quests: [],
    divergences: [],
    specialState: {},
    lastPlayedAt: '',
    createdAt: '',
  };

  const res = applyEngineStatePatch(
    camp,
    {
      setTitle: 'Freeblade',
      levelDelta: 4, // should clamp to maxLevelJumpPerTurn = 2
      newNpcs: [
        {
          name: 'Obsidian Rift Fang',
          rank: 'A',
          kind: 'monster',
          joinScene: true,
        },
      ],
      npcRankUpdates: [{ npcName: 'Rimuru Tempest', rank: 'SS', reason: 'Evolved freely' }],
      grantItems: [{ name: 'Ashen Fang', category: 'Material', rarity: 'Epic', quantity: 2 }],
      relationshipDeltas: [{ npcName: 'Obsidian Rift Fang', trustDelta: -10, respectDelta: 15 }],
    },
    DEFAULT_DIRECTOR_SETTINGS
  );

  assert.equal(res.campaign.character.title, 'Freeblade');
  assert.equal(res.campaign.character.level, 3); // clamped +2
  assert.equal(res.campaign.dynamicNpcs?.length, 1);
  assert.equal(res.campaign.dynamicNpcs?.[0].rank, 'A');
  assert.ok(res.campaign.presentNpcIds.includes(res.campaign.dynamicNpcs![0].id));
  assert.ok(res.campaign.character.inventory.some((i) => i.name === 'Ashen Fang' && i.quantity === 2));
  assert.ok(res.changes.some((c) => c.category === 'npc'));
});

test('prompt-engine enforces free open-world non-canon NPC autonomy and private thought masking', async () => {
  const { buildTurnPromptPackage } = await import('../prompt-engine');
  const camp: Campaign = {
    id: 'cp_prompt',
    title: 'Prompt Test',
    universeId: 'slime',
    mode: 'open_world',
    difficulty: 'balanced',
    eraId: 'era_tempest',
    activeArcId: 'slime_arc_2',
    completedCanonEventIds: [],
    activeBranchId: 'main',
    branches: [{ id: 'main', name: 'Main', parentBranchId: null, forkMessageId: null, createdAt: '', description: '' }],
    checkpoints: [],
    character: makeChar(),
    currentLocationId: 'tempest_capital',
    currentSceneTitle: 'Tempest Plaza',
    currentObjective: 'Choose freely',
    presentNpcIds: ['rimuru'],
    chapter: 1,
    turnCount: 1,
    clock: { year: 1, month: 4, day: 1, hour: 12, minute: 0, season: 'Spring', eraLabel: 'Open' },
    messages: [],
    memories: [],
    relationships: [],
    quests: [],
    divergences: [],
    specialState: {},
    lastPlayedAt: '',
    createdAt: '',
  };

  const pkg = buildTurnPromptPackage(camp, 'I plan to leave Tempest secretly tonight', 'think');
  assert.ok(pkg.systemInstruction.includes('FREE OPEN-WORLD SANDBOX'));
  assert.ok(pkg.systemInstruction.includes('AUTONOMOUS NPC AGENCY'));
  assert.ok(pkg.userPrompt.includes('PRIVATE INNER THOUGHT'));
  assert.ok(pkg.stats.estimatedTokens > 100);
});

test('slash-commands support autocomplete and direct engine updates', async () => {
  const { executeSlashCommand, getSlashSuggestions } = await import('./slash-commands');
  assert.ok(getSlashSuggestions('/le').some((c) => c.command === '/level'));
  const camp: Campaign = {
    id: 'cp_cmd',
    title: 'Cmd Test',
    universeId: 'slime',
    mode: 'open_world',
    difficulty: 'balanced',
    eraId: 'era_tempest',
    activeArcId: 'slime_arc_2',
    completedCanonEventIds: [],
    activeBranchId: 'main',
    branches: [{ id: 'main', name: 'Main', parentBranchId: null, forkMessageId: null, createdAt: '', description: '' }],
    checkpoints: [],
    character: makeChar(),
    currentLocationId: 'tempest_capital',
    currentSceneTitle: 'Tempest Plaza',
    currentObjective: 'Explore',
    presentNpcIds: [],
    chapter: 1,
    turnCount: 1,
    clock: { year: 1, month: 4, day: 1, hour: 12, minute: 0, season: 'Spring', eraLabel: 'Open' },
    messages: [],
    memories: [],
    relationships: [],
    quests: [],
    divergences: [],
    specialState: {},
    lastPlayedAt: '',
    createdAt: '',
  };

  const lvlRes = executeSlashCommand('/level 2', camp);
  assert.equal(lvlRes.handled, true);
  assert.equal(lvlRes.enginePatch?.levelDelta, 2);
});



