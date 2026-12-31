import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  generateStructuredAI,
  OPENROUTER_FALLBACK_MODEL,
  OPENROUTER_MAIN_MODEL,
} from '@/lib/openrouter';
import { retrieveLorebookContext } from '@/lib/engines/lorebook-engine';
import { normalizeNpcRank } from '@/lib/engines/npc-rank-engine';
import type { EngineStatePatch } from '@/lib/engines/ai-director-engine';
import type { Campaign, NpcRank } from '@/lib/types';

const RequestSchema = z.object({
  campaign: z.any(),
  question: z.string().min(1).max(3000),
  studioMode: z.boolean().default(false),
});

interface AssistantPayload {
  reply: string;
  statePatch?: EngineStatePatch;
}

function parseRankFromText(text: string): NpcRank {
  const m = text.match(/\b(ss|s|a|b|c|d|e|f)[-\s]?rank\b/i);
  if (m?.[1]) {
    const parsed = normalizeNpcRank(m[1]);
    if (parsed) return parsed;
  }
  return 'A';
}

function buildLocalAssistantResponse(
  campaign: Campaign,
  question: string,
  studioMode: boolean
): AssistantPayload {
  const q = question.toLowerCase();
  const hp = campaign.character.resources.find((r) => r.key === 'hp');
  const energy = campaign.character.resources.find((r) => r.key !== 'hp');

  if (studioMode) {
    if (q.includes('undo') || q.includes('rewind') || q.includes('revert')) {
      return {
        reply: 'Studio Mode active — rewinding your campaign state back one turn snapshot.',
        statePatch: { undoLastTurn: true },
      };
    }
    if (q.includes('heal') || q.includes('restore') || q.includes('full hp') || q.includes('recover')) {
      return {
        reply: `Restored ${campaign.character.name}'s Health and ${energy?.label ?? 'Energy'} reserves to full.`,
        statePatch: { restoreAll: true },
      };
    }
    if (q.includes('spawn') || q.includes('summon') || q.includes('create npc') || q.includes('monster')) {
      const rank = parseRankFromText(question);
      const isMonster = q.includes('monster') || q.includes('wolf') || q.includes('dragon') || q.includes('boss');
      const name = isMonster ? `${rank}-Rank Rift Stalker` : `${rank}-Rank Free Agent`;
      return {
        reply: `Created **${name}** (${rank} Rank) and brought them into the active scene.`,
        statePatch: {
          newNpcs: [
            {
              name,
              title: isMonster ? 'Wild Anomaly' : 'Independent Operative',
              race: isMonster ? 'Magic Beast' : 'Human',
              faction: isMonster ? 'Wild / Unaligned' : 'Independent',
              rank,
              kind: rank === 'S' || rank === 'SS' ? 'boss' : isMonster ? 'monster' : 'character',
              goals: 'React freely to your choices and pursue survival.',
              initialRelation: isMonster ? 'Hostile' : 'Wary',
              joinScene: true,
            },
          ],
        },
      };
    }
    if (q.includes('level') || q.includes('xp')) {
      return {
        reply: `Granted +1 Level and +1 Level-Up Choice to ${campaign.character.name}.`,
        statePatch: { levelDelta: 1, xpDelta: 100 },
      };
    }
    if (q.includes('sword') || q.includes('blade') || q.includes('item') || q.includes('gear') || q.includes('weapon')) {
      return {
        reply: `Forged **Aether-Tempered Relic Blade** directly into ${campaign.character.name}'s Inventory.`,
        statePatch: {
          grantItems: [
            {
              name: 'Aether-Tempered Relic Blade',
              category: 'Weapon',
              rarity: 'Epic',
              description: 'Custom-forged in Studio Mode to harmonize with your signature power.',
              effectText: '+4 Strength · +3 Magic Control',
            },
          ],
        },
      };
    }
    if (q.includes('buff') || q.includes('stat') || q.includes('stronger') || q.includes('magic')) {
      return {
        reply: `Adjusted ${campaign.character.name}'s attributes (+2 Magic Power, +2 Intelligence, +2 Willpower).`,
        statePatch: {
          attributeDeltas: { magicPower: 2, intelligence: 2, willpower: 2 },
        },
      };
    }
  }

  return {
    reply: `${campaign.character.name} is **Lv.${campaign.character.level}** at **${campaign.currentSceneTitle}** (${hp?.current ?? 0}/${hp?.max ?? 0} HP, ${energy?.current ?? 0}/${energy?.max ?? 0} ${energy?.label ?? 'Energy'}). ${
      studioMode
        ? 'Studio Mode is ON — ask me to spawn ranked NPCs/monsters (F–SS), restore vitals, change levels/titles/objectives, forge items, or undo the last turn.'
        : 'Toggle **Studio mode** above to let me directly edit stats, spawn ranked NPCs/monsters, forge items, or rewind turns.'
    }`,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid assistant request.' }, { status: 400 });
    }

    const { campaign, question, studioMode } = parsed.data;
    const typedCampaign = campaign as Campaign;
    const retrievedLore = retrieveLorebookContext(typedCampaign, question);

    const systemInstruction = `You are the LoreBox Open-World Game Engine Assistant & Studio Mode Director.
You have full visibility into the player's RPG state, dynamic NPCs/monsters (ranked F to SS), and world lore.
- When studioMode is FALSE: Answer rules, world lore, NPC agendas, stat scaling, or strategy questions concisely. Omit statePatch.
- When studioMode is TRUE: When asked to edit the game (heal, level, title, objective, chapter, attributes, items, skills, abilities, spawn NPCs/monsters ranked F–SS, re-rank NPCs, or undo), return a valid statePatch.
Return strictly JSON: { "reply": "string", "statePatch": { ... } }`;

    const contextSummary = JSON.stringify({
      campaignTitle: typedCampaign.title,
      universeId: typedCampaign.universeId,
      studioMode,
      chapter: typedCampaign.chapter,
      turnCount: typedCampaign.turnCount,
      objective: typedCampaign.currentObjective,
      dynamicNpcsCount: typedCampaign.dynamicNpcs?.length ?? 0,
      character: {
        name: typedCampaign.character.name,
        level: typedCampaign.character.level,
        xp: typedCampaign.character.xp,
        title: typedCampaign.character.title,
        resources: typedCampaign.character.resources,
        baseAttributes: typedCampaign.character.baseAttributes,
      },
    });

    const aiResult = await generateStructuredAI<AssistantPayload>({
      systemInstruction,
      userPrompt: `${retrievedLore.promptBlock}\n\nCampaign Context:\n${contextSummary}\n\nRequest:\n${question}`,
      preferredOrder: [OPENROUTER_MAIN_MODEL, OPENROUTER_FALLBACK_MODEL],
      temperature: 0.45,
      maxTokens: 1000,
    });

    if (!aiResult?.data?.reply) {
      const local = buildLocalAssistantResponse(typedCampaign, question, studioMode);
      return NextResponse.json({
        ...local,
        triggeredLore: retrievedLore.citations,
        modelUsed: 'studio-rules-engine',
      });
    }

    return NextResponse.json({
      reply: aiResult.data.reply,
      statePatch: studioMode ? aiResult.data.statePatch : undefined,
      triggeredLore: retrievedLore.citations,
      modelUsed: aiResult.modelUsed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Assistant error.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
