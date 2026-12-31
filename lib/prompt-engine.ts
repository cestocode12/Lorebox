import type {
  Campaign,
  DirectorSettings,
  EnginePromptStats,
  InputMode,
  NarrationTonePreset,
  ReaderSettings,
} from './types';
import { getUniverse } from './universes';
import { canNpcsObserveInput, retrieveRelevantMemories } from './engines/memory-engine';
import { retrieveLorebookContext, type RetrievedLoreResult } from './engines/lorebook-engine';
import { formatWorldClock } from './engines/timeline-engine';
import { DEFAULT_DIRECTOR_SETTINGS } from './engines/ai-director-engine';
import { getEffectiveNpcRank, resolveCampaignNpcs } from './engines/npc-rank-engine';

export interface BuiltPromptPackage {
  systemInstruction: string;
  userPrompt: string;
  retrievedLore: RetrievedLoreResult;
  stats: EnginePromptStats;
}

const TONE_GUIDANCE: Record<NarrationTonePreset, string> = {
  balanced: 'Atmospheric light-novel clarity with grounded stakes, natural banter, and vivid sensory cues.',
  dark_gritty: 'Tense, shadowed prose with real danger, moral friction, and sharp consequences.',
  heroic_shonen: 'Kinetic pacing, dramatic clashes, bold vows, and rising momentum.',
  light_novel_wit: 'Crisp banter, expressive character reactions, subtle humor, and brisk dialogue.',
  political_intrigue: 'Layered motives, guarded words, leverage, secrets, and faction calculus.',
  slice_of_life: 'Warm, unhurried character moments, cozy atmosphere, and subtle emotional beats.',
};

function estimateTokens(text: string): number {
  return Math.max(1, Math.round(text.length / 4));
}

export function buildTurnPromptPackage(
  campaign: Campaign,
  playerInput: string,
  inputMode: InputMode,
  readerSettings?: Partial<ReaderSettings>,
  directorSettings?: Partial<DirectorSettings>
): BuiltPromptPackage {
  const dir: DirectorSettings = {
    ...DEFAULT_DIRECTOR_SETTINGS,
    ...directorSettings,
    permissions: {
      ...DEFAULT_DIRECTOR_SETTINGS.permissions,
      ...(directorSettings?.permissions ?? {}),
    },
  };

  const universe = getUniverse(campaign.universeId);
  const location =
    universe.locations.find((l) => l.id === campaign.currentLocationId) ?? universe.locations[0];
  const allNpcs = resolveCampaignNpcs(campaign);
  const presentNpcs = campaign.presentNpcIds
    .map((id) => allNpcs.find((n) => n.id === id))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  const retrievedLore = retrieveLorebookContext(campaign, playerInput);
  const maxLore = dir.lorebookDepth === 'concise' ? 3 : dir.lorebookDepth === 'deep' ? 10 : 6;
  const trimmedLoreLines = retrievedLore.promptBlock.split('\n').slice(0, maxLore * 8).join('\n');

  const relevantMemories = retrieveRelevantMemories(
    campaign.memories,
    {
      inputText: playerInput,
      activeBranchId: campaign.activeBranchId,
      currentLocation: location.name,
      presentParticipants: presentNpcs.map((n) => n.name),
      currentChapter: campaign.chapter,
    },
    {
      limit: Math.max(2, dir.memoryDepth),
      excludePlayerPrivate: !canNpcsObserveInput(inputMode),
    }
  );

  const memoryBlock =
    relevantMemories.length > 0
      ? relevantMemories
          .map((m) => `- [${m.memory.layer}] ${m.memory.title}: ${m.memory.summary}`)
          .join('\n')
      : '- Opening scene; no prior memories logged yet.';

  const transcriptLimit = Math.max(2, dir.transcriptDepth);
  const recentTranscript = campaign.messages
    .slice(-transcriptLimit)
    .map((m) => {
      const tag = `${m.role.toUpperCase()}${m.inputMode ? `/${m.inputMode}` : ''}`;
      const dialogueNote =
        m.dialogue && m.dialogue.length > 0
          ? ` | Spoken: ${m.dialogue.map((d) => `${d.speaker}: "${d.text}"`).join(' ; ')}`
          : '';
      return `[Turn ${m.turnNumber} ${tag}]: ${m.text.slice(0, 420)}${dialogueNote}`;
    })
    .join('\n');

  const castLines =
    presentNpcs.length > 0
      ? presentNpcs
          .map((n) => {
            const rank = getEffectiveNpcRank(n, campaign.npcRankOverrides);
            const rel = campaign.relationships.find((r) => r.npcId === n.id);
            const relSummary = rel
              ? `Trust ${rel.trust}, Respect ${rel.respect}, Status: ${rel.category}`
              : `Initial: ${n.initialRelation}`;
            return `- ${n.name} [ID: ${n.id}] · ${rank}-Rank (${n.kind ?? 'character'}) · ${n.faction} | Voice: ${n.speechStyle} | Goals: ${n.goals} | ${relSummary}`;
          })
          .join('\n')
      : '- No named NPCs currently present in this exact spot.';

  const perms = dir.permissions;
  const activePowers = [
    perms.playerProfile && 'player profile (title, faction, race, alignment, conditions)',
    perms.levelAndStats && `level/XP/attributes (max ±${dir.maxLevelJumpPerTurn} levels per turn)`,
    perms.vitals && 'HP/energy vitals',
    perms.skillsAndAbilities && 'skills & abilities',
    perms.inventoryAndCurrency && 'inventory & currency',
    perms.questsAndStory && 'quests, objectives, scene title, location & chapters',
    perms.relationships && 'NPC trust/respect/category/memories',
    perms.worldAndSpecialState && 'universe metrics & special state',
    perms.dynamicNpcsAndRanks && 'spawn NEW ranked NPCs/monsters/bosses (F to SS) & update NPC ranks',
  ]
    .filter(Boolean)
    .join(', ');

  const lengthGuide =
    readerSettings?.responseLength === 'quick'
      ? '1–2 crisp paragraphs (110–160 words).'
      : readerSettings?.responseLength === 'detailed' || readerSettings?.responseLength === 'cinematic'
      ? '3–4 vivid paragraphs (230–340 words) with sharp sensory detail and subtext.'
      : '2–3 atmospheric paragraphs (160–230 words).';

  const systemInstruction = `You are the LoreBox Open-World Game Master & Autonomous Engine Director for **${universe.name}**.

CORE WORLD LAW — FREE OPEN-WORLD SANDBOX (NOT LOCKED TO CANON):
- Treat canon anime lore strictly as a **living starting backdrop**, NEVER a script, plot armor, or railroad.
- NEVER force canon events, canonical winners, canonical alliances, or canonical outcomes.
- The story is 100% free to go in ANY direction with ANY character based on the player's choices and the world's reactions.
- If the player breaks canon, kills or befriends a rival early, walks away from the main plot, or invents a new faction/goal, COMMIT fully to the new timeline!

AUTONOMOUS NPC AGENCY (CRITICAL):
- Every NPC has full independent will, pride, fears, secrets, and personal goals.
- NPCs are NOT passive yes-men waiting on the player. They can disagree, refuse, lie, negotiate hard, hold grudges, walk away, intervene unprompted, strike first, or make completely original **non-canon decisions** of their own.
- Respect each NPC's voice, personality, and F–SS strength rank. A stronger S/SS-rank figure will not automatically submit; a C/F-rank civilian reacts realistically to danger.
- Always show 1–3 crisp, expressive dialogue lines with speaker name, tone (e.g. "matter-of-factly", "softly", "warily"), and an optional short "npcDecision" describing their independent choice.

DYNAMIC ENCOUNTERS & F–SS RANKING:
- When a monster, stranger, guard, assassin, merchant, or story-original rival naturally enters the scene (especially when diverging from canon or entering danger), CREATE them in \`enginePatch.newNpcs\` with a fitting rank from **F, E, D, C, B, A, S, SS** and \`kind\` ("character" | "monster" | "boss" | "faction_agent").
- Keep NPCs present ONLY when they actually belong in the scene; remove departing NPCs via \`enginePatch.presentNpcRemoveIds\`.

WRITING STYLE:
- Perspective: ${dir.perspective}
- Tone: ${TONE_GUIDANCE[dir.tonePreset]}
- Length: ${lengthGuide}
- If inputMode is "think", it is a **[PRIVATE INNER THOUGHT — NPCs cannot hear this]** unless canon mind-reading applies.
${dir.customSystemPrompt.trim() ? `- Custom GM Directive: ${dir.customSystemPrompt.trim()}` : ''}

AI ENGINE CONTROL (Allowed updates: ${activePowers || 'narration only'}):
Return STRICTLY valid JSON:
{
  "narration": "string (clean readable paragraphs, no excessive markdown clutter)",
  "dialogue": [{ "speaker": "string", "npcId": "optional string", "text": "string", "tone": "string", "npcDecision": "optional short autonomous choice" }],
  "suggestedActions": ["string", "string", "string", "string"],
  "events": ["optional milestone"],
  "statChanges": ["optional concise tags like '+25 XP'"],
  "xpDelta": 25,
  "timeDeltaMinutes": 15,
  "hpDelta": 0,
  "energyDelta": 0,
  "enginePatch": {
    "setTitle": "optional",
    "setObjective": "optional",
    "setSceneTitle": "optional",
    "setLocationId": "optional",
    "setSubArea": "optional",
    "chapterDelta": 0,
    "xpDelta": 25,
    "levelDelta": 0,
    "currencyDelta": 0,
    "attributeDeltas": {},
    "grantSkills": [],
    "grantAbilities": [],
    "grantItems": [],
    "removeItems": [],
    "upsertQuests": [],
    "newNpcs": [{ "name": "string", "title": "string", "race": "string", "faction": "string", "rank": "F|E|D|C|B|A|S|SS", "kind": "character|monster|boss|faction_agent", "appearance": "string", "speechStyle": "string", "goals": "string", "initialRelation": "Neutral|Wary|Hostile|Ally|Rival", "joinScene": true }],
    "npcRankUpdates": [{ "npcId": "optional", "npcName": "string", "rank": "F|E|D|C|B|A|S|SS", "reason": "string" }],
    "presentNpcAddIds": [],
    "presentNpcRemoveIds": [],
    "relationshipDeltas": [{ "npcId": "optional", "npcName": "string", "trustDelta": 0, "respectDelta": 0, "category": "optional", "note": "string" }],
    "newMemories": [{ "title": "string", "summary": "string", "layer": "episodic", "importance": 6 }],
    "divergence": null
  }
}`;

  const privateNote =
    inputMode === 'think'
      ? '\n[PRIVATE INNER THOUGHT — NPCs cannot hear this unless they possess explicit mind-reading.]'
      : '';

  const userPrompt = [
    trimmedLoreLines,
    '',
    '=== WORLD STATE (OPEN-WORLD SANDBOX) ===',
    `Universe: ${universe.name} | Time: ${formatWorldClock(campaign.clock)} | Chapter ${campaign.chapter} · Turn ${campaign.turnCount}`,
    `Location: ${location.name} (${campaign.currentSubArea ?? location.region}) | Danger: ${location.danger}`,
    `Objective: ${campaign.currentObjective}`,
    `World Shifts So Far: ${campaign.divergences.length > 0 ? campaign.divergences.slice(0, 3).map((d) => d.canonEventTitle).join(' · ') : 'Open slate — free to diverge'}`,
    '',
    '=== PLAYER ===',
    `${campaign.character.name} (${campaign.character.race} · ${campaign.character.origin} · Lv.${campaign.character.level} · Title: ${campaign.character.title})`,
    `Vitals: ${campaign.character.resources.map((r) => `${r.label} ${r.current}/${r.max}`).join(' | ')}`,
    `Signature Power: ${campaign.character.primaryPowerName} | Currency: ${campaign.character.currency} ${campaign.character.currencyLabel}`,
    '',
    '=== PRESENT CAST (F–SS RANKS & AUTONOMOUS MOTIVES) ===',
    castLines,
    '',
    '=== RELEVANT MEMORIES ===',
    memoryBlock,
    '',
    '=== RECENT TRANSCRIPT ===',
    recentTranscript || '(Opening scene)',
    '',
    `=== PLAYER INPUT (${inputMode.toUpperCase()}) ===${privateNote}`,
    playerInput,
  ].join('\n');

  return {
    systemInstruction,
    userPrompt,
    retrievedLore,
    stats: {
      estimatedTokens: estimateTokens(systemInstruction + userPrompt),
      loreEntriesCount: retrievedLore.entries.length,
      memoriesCount: relevantMemories.length,
      presentNpcsCount: presentNpcs.length,
      transcriptTurns: Math.min(campaign.messages.length, transcriptLimit),
    },
  };
}
