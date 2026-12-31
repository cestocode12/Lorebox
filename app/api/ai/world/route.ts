import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  generateStructuredAI,
  OPENROUTER_FALLBACK_MODEL,
  OPENROUTER_MAIN_MODEL,
} from '@/lib/openrouter';
import type { CustomWorld, UniverseId } from '@/lib/types';

const RequestSchema = z.object({
  prompt: z.string().min(4).max(2000),
  baseUniverseId: z.enum(['slime', 'misfit', 'dxd']).default('slime'),
  isMod: z.boolean().default(false),
});

interface WorldDraftPayload {
  name: string;
  tagline: string;
  genre: string;
  powerSystemName: string;
  description: string;
  regions: string[];
  factions: string[];
  scenarios: Array<{
    title: string;
    premise: string;
    objective: string;
  }>;
}

function buildFallbackWorld(prompt: string, baseUniverseId: UniverseId, isMod: boolean): CustomWorld {
  const cleanTitle = prompt
    .replace(/[^a-zA-Z0-9\s'-]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    id: `cw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanTitle ? `${cleanTitle}${isMod ? ' Mod' : ' Realm'}` : isMod ? 'Arcane Expansion Mod' : 'Aetherfall Chronicles',
    tagline: prompt.slice(0, 96),
    genre: isMod ? 'Canon World Expansion · RPG Mod' : 'Original Anime Fantasy · Interactive RPG',
    powerSystemName: baseUniverseId === 'misfit' ? 'Astral Source Weaving' : baseUniverseId === 'dxd' ? 'Covenant Relics' : 'Resonant Soul Arts',
    description: `Crafted from your vision: "${prompt.trim()}". Features original factions, interconnected regions, and canon-compatible RPG progression.`,
    regions: ['Skyward Citadel', 'Sunken Lantern Ward', 'Outer Rift Frontier', 'Obsidian Archive'],
    factions: ['Vanguard Compact', 'Gilded Veil Syndicate', 'Keepers of the First Seal'],
    scenarios: [
      {
        title: 'Arrival at the Threshold',
        premise: `You step into the center of ${cleanTitle || 'this new realm'} as rival powers sense the awakening of an uncharted anomaly.`,
        objective: 'Establish your first foothold and uncover who pulls the strings.',
      },
      {
        title: 'Fractured Pact',
        premise: 'An ancient treaty collapses overnight, forcing strange allies to stand together before sunrise.',
        objective: 'Choose which faction earns your blade and survive the opening skirmish.',
      },
    ],
    baseUniverseId,
    isMod,
    createdAt: new Date().toISOString(),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please describe your world or mod in at least 4 characters.' }, { status: 400 });
    }

    const { prompt, baseUniverseId, isMod } = parsed.data;

    const aiResult = await generateStructuredAI<WorldDraftPayload>({
      systemInstruction: `You are LoreBox World Studio. Design a rich, cohesive, playable anime RPG ${
        isMod ? 'expansion mod' : 'original world'
      } with atmospheric regions, rival factions, a distinct power system, and 2 compelling starting scenarios.
Return strictly valid JSON:
{
  "name": "string",
  "tagline": "string",
  "genre": "string",
  "powerSystemName": "string",
  "description": "string",
  "regions": ["string", "string", "string", "string"],
  "factions": ["string", "string", "string"],
  "scenarios": [
    { "title": "string", "premise": "string", "objective": "string" },
    { "title": "string", "premise": "string", "objective": "string" }
  ]
}`,
      userPrompt: `Concept prompt: "${prompt}"\nBase mechanical template: ${baseUniverseId}`,
      preferredOrder: [OPENROUTER_MAIN_MODEL, OPENROUTER_FALLBACK_MODEL],
      temperature: 0.85,
      maxTokens: 1100,
    });

    if (!aiResult?.data?.name || !Array.isArray(aiResult.data.regions)) {
      return NextResponse.json({
        world: buildFallbackWorld(prompt, baseUniverseId, isMod),
        modelUsed: 'lorebox-world-smith',
      });
    }

    const generated = aiResult.data;
    const world: CustomWorld = {
      id: `cw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: generated.name,
      tagline: generated.tagline || prompt.slice(0, 96),
      genre: generated.genre || (isMod ? 'Canon World Mod' : 'Original Anime RPG'),
      powerSystemName: generated.powerSystemName || 'Resonant Arts',
      description: generated.description || prompt,
      regions: generated.regions.length > 0 ? generated.regions : ['Central Citadel', 'Outer Frontier'],
      factions: generated.factions?.length > 0 ? generated.factions : ['Vanguard Order'],
      scenarios:
        generated.scenarios?.length > 0
          ? generated.scenarios
          : buildFallbackWorld(prompt, baseUniverseId, isMod).scenarios,
      baseUniverseId,
      isMod,
      createdAt: new Date().toISOString(),
    };
    return NextResponse.json({ world, modelUsed: aiResult.modelUsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'World generation failed.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
