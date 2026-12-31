import type { Campaign, NpcProfile } from '../types';
import { getUniverse } from '../universes';
import { getUniverseLorebook, type LorebookEntry } from '../universes/lorebook-db';

export interface RetrievedLoreResult {
  entries: LorebookEntry[];
  matchedNpcs: NpcProfile[];
  promptBlock: string;
  citations: Array<{ id: string; title: string; category: string }>;
}

export function retrieveLorebookContext(campaign: Campaign, playerInput: string): RetrievedLoreResult {
  const universe = getUniverse(campaign.universeId);
  const allEntries = getUniverseLorebook(campaign.universeId);
  const currentLoc = universe.locations.find((l) => l.id === campaign.currentLocationId);
  const activeArc = universe.arcs.find((a) => a.id === campaign.activeArcId);

  const recentText = campaign.messages
    .slice(-3)
    .map((m) => m.text)
    .join(' ');
  const haystack = `${playerInput} ${campaign.currentSceneTitle} ${campaign.currentObjective} ${currentLoc?.name ?? ''} ${activeArc?.title ?? ''} ${recentText}`.toLowerCase();

  const scoredEntries: Array<{ entry: LorebookEntry; score: number }> = [];

  for (const entry of allEntries) {
    let score = 0;
    if (entry.alwaysInject) score += 100;

    for (const kw of entry.keywords) {
      if (kw.length >= 3 && haystack.includes(kw.toLowerCase())) {
        score += playerInput.toLowerCase().includes(kw.toLowerCase()) ? 24 : 10;
      }
    }

    if (activeArc) {
      const arcWords = activeArc.title.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
      for (const w of arcWords) {
        if (entry.title.toLowerCase().includes(w)) score += 14;
      }
    }

    if (score > 0) {
      scoredEntries.push({ entry, score });
    }
  }

  scoredEntries.sort((a, b) => b.score - a.score);
  const selectedEntries = scoredEntries.slice(0, 4).map((s) => s.entry);

  const lowerInput = playerInput.toLowerCase();
  const matchedNpcMap = new Map<string, NpcProfile>();

  for (const npcId of campaign.presentNpcIds) {
    const found = universe.npcs.find((n) => n.id === npcId);
    if (found) matchedNpcMap.set(found.id, found);
  }

  for (const npc of universe.npcs) {
    if (matchedNpcMap.size >= 10) break;
    const full = npc.name.toLowerCase();
    const first = full.split(/\s+/)[0];
    if (lowerInput.includes(full) || (first.length >= 4 && lowerInput.includes(first))) {
      matchedNpcMap.set(npc.id, npc);
    }
  }

  const matchedNpcs = Array.from(matchedNpcMap.values()).slice(0, 10);

  const entryBlock = selectedEntries
    .map((e) => `- [${e.category} · ${e.seasonOrArc}] ${e.title}: ${e.content}`)
    .join('\n');

  const npcDossierBlock = matchedNpcs
    .map(
      (n) =>
        `- ${n.name} (${n.title} | ${n.race} | ${n.faction} | ${n.powerClass}): Role: ${n.canonRole} Speech: ${n.speechStyle} Abilities: ${n.abilities.join(', ')}. Secret: ${n.secrets}`
    )
    .join('\n');

  const promptBlock = [
    '=== ACTIVATED ANIME CANON LOREBOOK ===',
    entryBlock || '- Standard universe canon applies.',
    '',
    '=== ACTIVE & MENTIONED CANON CHARACTER DOSSIERS ===',
    npcDossierBlock || '- No canon NPCs currently present.',
  ].join('\n');

  const citations = selectedEntries.map((e) => ({
    id: e.id,
    title: e.title,
    category: e.category,
  }));

  return {
    entries: selectedEntries,
    matchedNpcs,
    promptBlock,
    citations,
  };
}
