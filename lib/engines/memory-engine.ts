import type { InputMode, MemoryRecord } from '../types';

export interface MemoryQuery {
  inputText: string;
  activeBranchId: string;
  currentLocation: string;
  presentParticipants: string[];
  currentChapter: number;
}

export interface ScoredMemory {
  memory: MemoryRecord;
  score: number;
}

export function canNpcsObserveInput(mode: InputMode): boolean {
  return mode !== 'think' && mode !== 'direction';
}

export function retrieveRelevantMemories(
  memories: MemoryRecord[],
  query: MemoryQuery,
  options?: { limit?: number; excludePlayerPrivate?: boolean }
): ScoredMemory[] {
  const limit = options?.limit ?? 10;
  const excludePlayerPrivate = Boolean(options?.excludePlayerPrivate);
  const inputTokens = query.inputText
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);
  const lowerLocation = query.currentLocation.toLowerCase();
  const presentLower = query.presentParticipants.map((p) => p.toLowerCase());

  const scored: ScoredMemory[] = [];

  for (const mem of memories) {
    if (mem.invalidated) continue;
    if (mem.branchId !== query.activeBranchId) continue;
    if (excludePlayerPrivate && mem.visibility === 'player') continue;

    let score = mem.importance * 2 + mem.emotionalWeight;
    if (mem.pinned) score += 35;
    if (mem.layer === 'permanent_identity') score += 25;
    if (mem.unresolved) score += 12;

    if (mem.location.toLowerCase() === lowerLocation) score += 10;

    for (const part of mem.participants) {
      if (presentLower.includes(part.toLowerCase())) {
        score += 14;
      }
    }

    const hay = `${mem.title} ${mem.summary}`.toLowerCase();
    for (const tok of inputTokens) {
      if (hay.includes(tok)) score += 9;
    }

    const chapterDist = Math.abs(query.currentChapter - mem.chapter);
    score += Math.max(0, 8 - chapterDist * 2);

    scored.push({ memory: mem, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
