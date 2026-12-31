import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  generateStructuredAI,
  OPENROUTER_FALLBACK_MODEL,
  OPENROUTER_MAIN_MODEL,
} from '@/lib/openrouter';
import { getUniverse } from '@/lib/universes';
import type { UniverseId } from '@/lib/types';

const RequestSchema = z.object({
  universeId: z.enum(['slime', 'misfit', 'dxd']),
  prompt: z.string().min(2).max(2000).optional(),
  concept: z.string().min(2).max(2000).optional(),
});

interface CharacterDraftPayload {
  backstory: string;
  title?: string;
  hiddenIdentity?: string;
  motivation?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    const conceptText = parsed.success ? (parsed.data.prompt ?? parsed.data.concept ?? '').trim() : '';
    if (!parsed.success || conceptText.length < 2) {
      return NextResponse.json({ error: 'Please provide character details to draft a backstory.' }, { status: 400 });
    }

    const { universeId } = parsed.data;
    const universe = getUniverse(universeId as UniverseId);

    const aiResult = await generateStructuredAI<CharacterDraftPayload>({
      systemInstruction: `You are LoreBox Character Architect for **${universe.name}**.
Write a vivid, canon-authentic 2-paragraph character backstory (90–140 words) grounded in ${universe.powerSystemName} and ${universe.shortName}'s lore.
Return strictly JSON: { "backstory": "string", "title": "string", "hiddenIdentity": "string", "motivation": "string" }`,
      userPrompt: `Character concept:\n${conceptText}`,
      preferredOrder: [OPENROUTER_MAIN_MODEL, OPENROUTER_FALLBACK_MODEL],
      temperature: 0.85,
      maxTokens: 700,
    });

    if (!aiResult?.data?.backstory) {
      return NextResponse.json({
        backstory: `Forged amidst the shifting tides of ${universe.shortName}, your soul awakened with an unmistakable resonance tuned to ${universe.powerSystemName}. Rather than bow to old hierarchies, you walked into the eye of the coming storm carrying an unspoken vow—determined to test your convictions beside legends and carve an unshakable name into this era's chronicle.`,
        title: `Sovereign Anomaly of ${universe.shortName}`,
        modelUsed: 'lorebox-character-smith',
      });
    }

    return NextResponse.json({
      ...aiResult.data,
      modelUsed: aiResult.modelUsed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Character generation error.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
