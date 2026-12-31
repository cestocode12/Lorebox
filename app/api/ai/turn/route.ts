import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { assembleTurnContext } from '@/lib/context-assembler';
import {
  generateStructuredAI,
  OPENROUTER_FALLBACK_MODEL,
  OPENROUTER_MAIN_MODEL,
} from '@/lib/openrouter';
import { getUniverse } from '@/lib/universes';
import {
  DEFAULT_DIRECTOR_SETTINGS,
  type DynamicNpcSpawnInput,
  type EngineStatePatch,
} from '@/lib/engines/ai-director-engine';
import {
  getEffectiveNpcRank,
  normalizeNpcRank,
  resolveCampaignNpcs,
} from '@/lib/engines/npc-rank-engine';
import type {
  Campaign,
  DialogueLine,
  DirectorSettings,
  EnginePromptStats,
  InputMode,
  NpcRank,
  ReaderSettings,
} from '@/lib/types';

const TurnRequestSchema = z.object({
  campaign: z.any(),
  playerInput: z.string().min(1).max(4000),
  inputMode: z
    .enum(['act', 'speak', 'think', 'observe', 'ability', 'item', 'travel', 'train', 'wait', 'direction'])
    .default('act'),
  settings: z.any().optional(),
  directorSettings: z.any().optional(),
});

interface TurnPayload {
  narration: string;
  dialogue?: DialogueLine[];
  suggestedActions?: string[];
  events?: string[];
  statChanges?: string[];
  xpDelta?: number;
  timeDeltaMinutes?: number;
  hpDelta?: number;
  energyDelta?: number;
  newObjective?: string;
  newMemory?: { title: string; summary: string; layer?: string; importance?: number } | null;
  relationshipDeltas?: Array<{
    npcId?: string;
    npcName: string;
    trustDelta?: number;
    respectDelta?: number;
    note?: string;
  }>;
  divergence?: {
    canonEventTitle: string;
    changeDescription: string;
    severity: 'Minor' | 'Major' | 'World-Shifting';
  } | null;
  enginePatch?: EngineStatePatch;
  promptStats?: EnginePromptStats;
}

function detectRequestedRank(text: string): NpcRank {
  const m = text.match(/\b(ss|s|a|b|c|d|e|f)[-\s]?rank\b/i);
  if (m?.[1]) {
    const parsed = normalizeNpcRank(m[1]);
    if (parsed) return parsed;
  }
  if (/\b(boss|calamity|demon lord|ancient dragon|catastrophe)\b/i.test(text)) return 'S';
  if (/\b(elite|commander|high|dire|alpha|knight captain)\b/i.test(text)) return 'A';
  if (/\b(monster|beast|wolf|golem|demon|bandit|assassin|hunter|mercenary)\b/i.test(text)) return 'B';
  return 'C';
}

function buildIntentAwareFallback(
  campaign: Campaign,
  playerInput: string,
  inputMode: InputMode,
  directorSettings: DirectorSettings
): TurnPayload {
  const universe = getUniverse(campaign.universeId);
  const location =
    universe.locations.find((l) => l.id === campaign.currentLocationId) ?? universe.locations[0];
  const allNpcs = resolveCampaignNpcs(campaign);
  const presentNpcs = campaign.presentNpcIds
    .map((id) => allNpcs.find((n) => n.id === id))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
  const leadNpc = presentNpcs[0] ?? allNpcs[0];
  const secondNpc = presentNpcs[1];
  const leadRank = leadNpc ? getEffectiveNpcRank(leadNpc, campaign.npcRankOverrides) : 'C';

  const lower = playerInput.toLowerCase();
  const isThought = inputMode === 'think';
  const mentionsEncounter =
    /\b(monster|beast|wolf|dragon|demon|boss|assassin|ambush|bandit|stranger|mercenary|encounter|confront|summon|appear|attack)\b/i.test(
      playerInput
    );
  const breaksCanon =
    /\b(ignore|canon|script|betray|refuse|leave|rebel|declare war|own way|new faction|free|abandon)\b/i.test(
      playerInput
    );
  const mentionsTrain = /\b(train|practice|spar|meditate|drill|study)\b/i.test(playerInput);
  const mentionsItem = /\b(buy|take|loot|craft|forge|pick up|search|inspect|chest)\b/i.test(playerInput);

  const newNpcs: DynamicNpcSpawnInput[] = [];
  let narration = '';
  const dialogue: DialogueLine[] = [];
  const events: string[] = [];
  const statChanges: string[] = [];
  const patch: EngineStatePatch = {
    xpDelta: 25,
    timeDeltaMinutes: mentionsTrain ? 45 : 15,
  };

  if (mentionsEncounter && directorSettings.permissions.dynamicNpcsAndRanks) {
    const rank = detectRequestedRank(playerInput);
    const isMonster = /\b(monster|beast|wolf|dragon|golem|slime|chimera|fiend)\b/i.test(lower);
    const isBoss = rank === 'S' || rank === 'SS' || /\b(boss|lord|alpha)\b/i.test(lower);
    const monsterNames: Record<NpcRank, string> = {
      SS: 'Eclipse Sovereign',
      S: 'Ashen Tempest Wyrm',
      A: 'Obsidian Rift Fang',
      B: 'Ironmane Direwolf',
      C: 'Cinderback Stalker',
      D: 'Thornhide Boar',
      E: 'Marsh Fang Imp',
      F: 'Stray Field Slime',
    };
    const charNames: Record<NpcRank, string> = {
      SS: 'Veylan the Unbound',
      S: 'Lady Kurenai',
      A: 'Dorian Vale',
      B: 'Sera Holt',
      C: 'Renn of the Gate',
      D: 'Toma the Scout',
      E: 'Pell the Runner',
      F: 'Nori the Peddler',
    };
    const spawnName = isMonster ? monsterNames[rank] : charNames[rank];
    const kind = isBoss ? 'boss' : isMonster ? 'monster' : 'character';
    newNpcs.push({
      name: spawnName,
      title: isMonster ? `${rank}-Rank Anomaly` : `${rank}-Rank Free Agent`,
      race: isMonster ? 'Magic Beast' : 'Drifter',
      faction: isMonster ? 'Wild Threat' : 'Independent',
      rank,
      kind,
      location: location.name,
      appearance: isMonster
        ? `A towering ${rank}-rank predator radiating crackling aura across ${location.name}.`
        : `A sharp-eyed ${rank}-rank outsider watching the street with an unreadable agenda.`,
      speechStyle: isMonster
        ? 'Deep resonant snarls that rattle nearby stone.'
        : 'Dry, guarded, and quick to test leverage.',
      goals: isMonster
        ? 'Test the strongest aura here and claim this territory.'
        : 'Strike a profitable deal — or cut losses if the odds turn.',
      initialRelation: isMonster || isBoss ? 'Hostile' : 'Wary',
      joinScene: true,
    });
    patch.newNpcs = newNpcs;
    patch.hpDelta = isMonster ? -6 : 0;
    events.push(`${spawnName} (${rank} Rank) entered ${location.name}`);
    statChanges.push('+35 XP', `${rank}-Rank Encounter`);
    patch.xpDelta = 35;

    narration = `The atmosphere in ${location.name} snaps taut as an unscripted threat breaks into the open. Answering your move, **${spawnName}** — unmistakably ${rank}-rank — claims the center of the ground and locks onto you before anyone can quote an old plan.\n\nNearby, ${leadNpc ? `${leadNpc.name} shifts their stance without waiting for your orders, weighing whether to fight beside you or let you prove yourself first.` : 'the crowd scatters toward the timber awnings.'}`;

    dialogue.push({
      speaker: spawnName,
      text: isMonster
        ? `The air around you carries ambition... show me whether you survive a single step into my range.`
        : `I don't care what stories people tell about this place. Give me a real reason not to walk away — or draw.`,
      tone: isMonster ? 'menacingly' : 'coldly',
      npcDecision: isMonster ? 'Stakes out territory and refuses to retreat' : 'Refuses to follow any pre-set alliance',
    });

    if (leadNpc) {
      dialogue.push({
        speaker: leadNpc.name,
        npcId: leadNpc.id,
        text: `Wait — that wasn't supposed to be here. ${campaign.character.name}, if you provoke it now, I'm choosing my own angle.`,
        tone: 'sharply',
        npcDecision: 'Prepares independent flank position',
      });
    }
  } else if (isThought) {
    narration = `You keep your eyes calm across ${location.name}, letting the unspoken thought turn over in silence. ${leadNpc ? `${leadNpc.name} remains unaware of what you just weighed, though their posture hints they are hiding an agenda of their own.` : 'The quiet hum of the district carries on untouched.'}`;
    if (leadNpc) {
      dialogue.push({
        speaker: leadNpc.name,
        npcId: leadNpc.id,
        text: `You've gone quiet. If you're planning something reckless behind that look, don't expect me to clean it up for free.`,
        tone: 'warily',
        npcDecision: 'Keeps private motives concealed while reading your mood',
      });
    }
    statChanges.push('+15 XP');
    patch.xpDelta = 15;
  } else if (breaksCanon) {
    patch.divergence = {
      canonEventTitle: `Off-Script Choice at ${location.name}`,
      changeDescription: `${campaign.character.name} rejected the expected path: "${playerInput.slice(0, 120)}"`,
      severity: 'Major',
    };
    patch.setObjective = `Forge your own path out of ${location.name}`;
    events.push('Timeline shifted freely off canon');
    statChanges.push('+35 XP', 'World Shift');
    patch.xpDelta = 35;

    narration = `Your choice cuts clean across every expectation tied to ${location.name}. Silence ripples outward as onlookers realize nobody here is reading from an old script anymore.\n\nRather than bending instantly to your will, ${leadNpc ? `${leadNpc.name} (${leadRank} rank) evaluates the fallout on their own terms — balancing loyalty, pride, and what they actually stand to gain if the old order cracks.` : 'distant factions shift their attention toward the sudden break in protocol.'}`;

    if (leadNpc) {
      dialogue.push({
        speaker: leadNpc.name,
        npcId: leadNpc.id,
        text: `Throw away the usual script if you want, ${campaign.character.name}. Just remember — if you walk off that road, I decide whether I walk beside you or step into your way.`,
        tone: 'matter-of-factly',
        npcDecision: 'Re-evaluates loyalty independently of canon',
      });
    }
    if (secondNpc) {
      dialogue.push({
        speaker: secondNpc.name,
        npcId: secondNpc.id,
        text: `I'll give this one hour before word leaves the district. Move first, or someone stronger will.`,
        tone: 'softly',
        npcDecision: 'Decides whether to leak news or stay silent',
      });
    }
    patch.relationshipDeltas = leadNpc
      ? [
          {
            npcId: leadNpc.id,
            npcName: leadNpc.name,
            trustDelta: -2,
            respectDelta: 7,
            note: `Surprised by ${campaign.character.name}'s break from expectations.`,
          },
        ]
      : [];
  } else if (mentionsTrain) {
    const skillName = campaign.character.skills[0]?.name ?? 'Combat Instinct';
    patch.grantSkills = [{ name: skillName, xpDelta: 45 }];
    patch.energyDelta = -12;
    patch.xpDelta = 30;
    statChanges.push('+30 XP', `${skillName} +45 XP`);
    narration = `You carve out focused training space near ${location.name}, sharpening the edge of ${skillName} until the ambient pressure answers more cleanly to your breath. Around you, ${leadNpc ? `${leadNpc.name} watches half the drill before turning back to their own business.` : 'the afternoon light lengthens across the stone.'}`;
    if (leadNpc) {
      dialogue.push({
        speaker: leadNpc.name,
        npcId: leadNpc.id,
        text: `Your footwork is cleaner, though you still telegraph the turn. Keep pushing — nobody out here pauses a duel so you can catch your breath.`,
        tone: 'critically',
        npcDecision: 'Offers blunt critique without coddling the player',
      });
    }
  } else {
    narration = `Across ${location.name}, your move — "${playerInput.slice(0, 120)}" — lands with immediate weight. Nobody waits politely for a cue; ${leadNpc ? `${leadNpc.name} reads your angle at once and reacts according to their own pride and priorities.` : 'the surrounding district shifts around your presence.'}`;
    if (leadNpc) {
      dialogue.push({
        speaker: leadNpc.name,
        npcId: leadNpc.id,
        text: `Interesting choice, ${campaign.character.name}. Tell me plainly what you actually want out of ${location.name} — because I'm not putting my own neck on the line for half-truths.`,
        tone: 'steadily',
        npcDecision: 'Pushes back for real intent before committing',
      });
    }
    if (secondNpc) {
      dialogue.push({
        speaker: secondNpc.name,
        npcId: secondNpc.id,
        text: `Say it quick. Someone else is already moving across the far edge of the plaza, and they won't ask nicely.`,
        tone: 'quietly',
        npcDecision: 'Watches exits and keeps options open',
      });
    }
    if (mentionsItem && directorSettings.permissions.inventoryAndCurrency) {
      patch.grantItems = [
        {
          name: 'Field Ledger Fragment',
          category: 'Quest Item',
          rarity: 'Uncommon',
          quantity: 1,
          description: `Recovered in ${location.name} during an unscripted exchange.`,
        },
      ];
      statChanges.push('+1 Item');
    }
    statChanges.push('+25 XP');
    patch.relationshipDeltas = leadNpc
      ? [
          {
            npcId: leadNpc.id,
            npcName: leadNpc.name,
            trustDelta: 3,
            respectDelta: 4,
            note: `Reacted directly to ${campaign.character.name} at ${location.name}.`,
          },
        ]
      : [];
  }

  return {
    narration,
    dialogue,
    suggestedActions: [
      `Challenge ${leadNpc?.name ?? 'the nearest figure'} to state their real price`,
      `Break away from ${location.name} and explore an unscripted route`,
      `Confront a roaming A-rank monster outside the main road`,
      `Keep quiet and observe everyone's hidden leverage`,
    ],
    events,
    statChanges,
    xpDelta: patch.xpDelta ?? 25,
    timeDeltaMinutes: patch.timeDeltaMinutes ?? 15,
    hpDelta: patch.hpDelta ?? 0,
    energyDelta: patch.energyDelta ?? 0,
    relationshipDeltas: patch.relationshipDeltas,
    divergence: patch.divergence ?? null,
    enginePatch: patch,
    newMemory: {
      title: breaksCanon ? `Broke script at ${location.name}` : `Exchange at ${location.name}`,
      summary: `${campaign.character.name} (${inputMode}): "${playerInput.slice(0, 120)}"`,
      layer: 'episodic',
      importance: breaksCanon || mentionsEncounter ? 8 : 6,
    },
  };
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  try {
    const body = await req.json();
    const parsed = TurnRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid turn payload.' }, { status: 400 });
    }

    const campaign = parsed.data.campaign as Campaign;
    const playerInput = parsed.data.playerInput.trim();
    const inputMode = parsed.data.inputMode as InputMode;
    const settings = (parsed.data.settings ?? {}) as Partial<ReaderSettings>;
    const rawDir = (parsed.data.directorSettings ?? {}) as Partial<DirectorSettings>;
    const directorSettings: DirectorSettings = {
      ...DEFAULT_DIRECTOR_SETTINGS,
      ...rawDir,
      permissions: {
        ...DEFAULT_DIRECTOR_SETTINGS.permissions,
        ...(rawDir.permissions ?? {}),
      },
    };

    const { systemInstruction, userPrompt, retrievedLore, stats } = assembleTurnContext(
      campaign,
      playerInput,
      inputMode,
      settings,
      directorSettings
    );

    const preferredOrder =
      settings.preferredModel === OPENROUTER_FALLBACK_MODEL
        ? [OPENROUTER_FALLBACK_MODEL, OPENROUTER_MAIN_MODEL]
        : [OPENROUTER_MAIN_MODEL, OPENROUTER_FALLBACK_MODEL];

    const aiResult = await generateStructuredAI<TurnPayload>({
      systemInstruction,
      userPrompt,
      preferredOrder,
      temperature: directorSettings.temperature ?? 0.86,
      maxTokens: 1700,
    });

    if (!aiResult?.data?.narration) {
      const fallback = buildIntentAwareFallback(campaign, playerInput, inputMode, directorSettings);
      const latencyMs = Date.now() - startedAt;
      return NextResponse.json({
        ...fallback,
        result: fallback,
        triggeredLore: retrievedLore.citations,
        modelUsed: 'lorebox-openworld-engine',
        promptStats: { ...stats, modelUsed: 'lorebox-openworld-engine' },
        latencyMs,
      });
    }

    const d = aiResult.data;
    const mergedPatch: EngineStatePatch = {
      ...(d.enginePatch ?? {}),
      xpDelta: d.enginePatch?.xpDelta ?? (typeof d.xpDelta === 'number' ? d.xpDelta : 25),
      hpDelta: d.enginePatch?.hpDelta ?? (typeof d.hpDelta === 'number' ? d.hpDelta : 0),
      energyDelta: d.enginePatch?.energyDelta ?? (typeof d.energyDelta === 'number' ? d.energyDelta : 0),
      timeDeltaMinutes:
        d.enginePatch?.timeDeltaMinutes ?? (typeof d.timeDeltaMinutes === 'number' ? d.timeDeltaMinutes : 15),
      setObjective: d.enginePatch?.setObjective || d.newObjective || undefined,
      relationshipDeltas:
        d.enginePatch?.relationshipDeltas ??
        (Array.isArray(d.relationshipDeltas) ? d.relationshipDeltas : undefined),
      divergence: d.enginePatch?.divergence ?? d.divergence ?? null,
      newMemories:
        d.enginePatch?.newMemories ??
        (d.newMemory?.title && d.newMemory?.summary
          ? [
              {
                title: d.newMemory.title,
                summary: d.newMemory.summary,
                layer: (d.newMemory.layer as 'episodic') ?? 'episodic',
                importance: d.newMemory.importance ?? 6,
              },
            ]
          : undefined),
    };

    const cleanResult: TurnPayload = {
      narration: d.narration,
      dialogue: Array.isArray(d.dialogue) ? d.dialogue : [],
      suggestedActions:
        Array.isArray(d.suggestedActions) && d.suggestedActions.length > 0
          ? d.suggestedActions.slice(0, 4)
          : [
              'Press the speaker on their real motive',
              'Take a completely different route',
              'Inspect the area for hidden threats',
              'Wait and let others act first',
            ],
      events: Array.isArray(d.events) ? d.events : [],
      statChanges: Array.isArray(d.statChanges) ? d.statChanges : [],
      xpDelta: mergedPatch.xpDelta,
      timeDeltaMinutes: mergedPatch.timeDeltaMinutes,
      hpDelta: mergedPatch.hpDelta,
      energyDelta: mergedPatch.energyDelta,
      newObjective: mergedPatch.setObjective,
      relationshipDeltas: mergedPatch.relationshipDeltas ?? [],
      divergence: mergedPatch.divergence ?? null,
      enginePatch: mergedPatch,
    };

    const latencyMs = Date.now() - startedAt;
    return NextResponse.json({
      ...cleanResult,
      result: cleanResult,
      triggeredLore: retrievedLore.citations,
      modelUsed: aiResult.modelUsed,
      promptStats: { ...stats, modelUsed: aiResult.modelUsed },
      latencyMs,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Story turn generation failed.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
