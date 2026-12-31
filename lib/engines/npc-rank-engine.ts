import type { Campaign, NpcKind, NpcProfile, NpcRank, UniverseId } from '../types';
import { getUniverse } from '../universes';

export const NPC_RANK_ORDER: NpcRank[] = ['SS', 'S', 'A', 'B', 'C', 'D', 'E', 'F'];
export const VALID_NPC_RANKS = new Set<NpcRank>(NPC_RANK_ORDER);

export interface NpcRankMeta {
  rank: NpcRank;
  label: string;
  shortLabel: string;
  threatHint: string;
  textColor: string;
  barColor: string;
  baseHp: number;
}

const RANK_META: Record<NpcRank, NpcRankMeta> = {
  SS: {
    rank: 'SS',
    label: 'SS Rank · Catastrophe',
    shortLabel: 'SS',
    threatHint: 'World-altering sovereign threat',
    textColor: 'text-[#f6d87d]',
    barColor: 'from-[#d4af37] to-[#fde68a]',
    baseHp: 2400,
  },
  S: {
    rank: 'S',
    label: 'S Rank · Disaster',
    shortLabel: 'S',
    threatHint: 'Nation-class champion or calamity',
    textColor: 'text-amber-300',
    barColor: 'from-amber-500 to-amber-300',
    baseHp: 1650,
  },
  A: {
    rank: 'A',
    label: 'A Rank · Hazard',
    shortLabel: 'A',
    threatHint: 'Elite veteran or war commander',
    textColor: 'text-rose-300',
    barColor: 'from-rose-500 to-rose-300',
    baseHp: 1120,
  },
  B: {
    rank: 'B',
    label: 'B Rank · Strong',
    shortLabel: 'B',
    threatHint: 'Seasoned captain or knight',
    textColor: 'text-orange-300',
    barColor: 'from-orange-500 to-orange-300',
    baseHp: 740,
  },
  C: {
    rank: 'C',
    label: 'C Rank · Trained',
    shortLabel: 'C',
    threatHint: 'Capable fighter or mage',
    textColor: 'text-sky-300',
    barColor: 'from-sky-500 to-sky-300',
    baseHp: 460,
  },
  D: {
    rank: 'D',
    label: 'D Rank · Skirmisher',
    shortLabel: 'D',
    threatHint: 'Apprentice guard or wild beast',
    textColor: 'text-emerald-300',
    barColor: 'from-emerald-500 to-emerald-300',
    baseHp: 290,
  },
  E: {
    rank: 'E',
    label: 'E Rank · Novice',
    shortLabel: 'E',
    threatHint: 'Scout, courier, or minor monster',
    textColor: 'text-slate-300',
    barColor: 'from-slate-400 to-slate-300',
    baseHp: 170,
  },
  F: {
    rank: 'F',
    label: 'F Rank · Civilian',
    shortLabel: 'F',
    threatHint: 'Non-combatant or fledgling presence',
    textColor: 'text-[#a39e93]',
    barColor: 'from-stone-500 to-stone-400',
    baseHp: 100,
  },
};

export function normalizeNpcRank(raw: unknown): NpcRank | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toUpperCase().replace(/\s*RANK\s*/g, '').replace(/\+/g, '');
  if (cleaned === 'SPECIAL S' || cleaned === 'SSS' || cleaned === 'SS' || cleaned === 'EX' || cleaned === 'CATASTROPHE') {
    return 'SS';
  }
  if (cleaned === 'DISASTER' || cleaned === 'SPECIAL A' || cleaned === 'S') return 'S';
  if (cleaned === 'HAZARD' || cleaned === 'A') return 'A';
  if (cleaned === 'B') return 'B';
  if (cleaned === 'C') return 'C';
  if (cleaned === 'D') return 'D';
  if (cleaned === 'E') return 'E';
  if (cleaned === 'F') return 'F';
  return null;
}

export function inferNpcRank(
  npc: Pick<NpcProfile, 'rank' | 'powerClass' | 'tier' | 'kind'>
): NpcRank {
  if (npc.rank && VALID_NPC_RANKS.has(npc.rank)) return npc.rank;

  const pc = (npc.powerClass || '').toUpperCase().trim();

  // Check explicit non-combat / weak descriptors FIRST so words like "Civilian" never hit letter C
  if (
    pc.includes('CIVILIAN') ||
    pc.includes('COMMONER') ||
    pc.includes('NON-COMBAT') ||
    pc.includes('UNARMED') ||
    pc.includes('NORMAL HUMAN') ||
    pc.includes('CITIZEN')
  ) {
    return 'F';
  }

  // High-tier anime terminology
  if (
    pc.includes('CATASTROPHE') ||
    pc.includes('TRUE DRAGON') ||
    pc.includes('PRIMORDIAL') ||
    pc.includes('GOD') ||
    pc.includes('DEMON KING') ||
    pc.includes('SUPREME') ||
    pc.includes('OUTER') ||
    pc.includes('SS') ||
    /(?:^|[\s(])SPECIAL S(?:\+)?(?:[\s)]|$)/.test(pc) ||
    pc.includes('SUPER DEVIL') ||
    pc.includes('HEAVENLY DRAGON')
  ) {
    return 'SS';
  }

  if (
    pc.includes('DISASTER') ||
    pc.includes('DEMON LORD') ||
    pc.includes('AWAKENED') ||
    pc.includes('SATAN') ||
    pc.includes('ULTIMATE') ||
    pc.includes('SAINT') ||
    pc.includes('SERAPH') ||
    pc.includes('FOUNDER') ||
    /(?:^|[\s(])SPECIAL A(?:\+)?(?:[\s)]|$)/.test(pc) ||
    /(?:^|[\s(])S\+?(?:[\s)]|$)/.test(pc)
  ) {
    return 'S';
  }

  if (
    pc.includes('HAZARD') ||
    pc.includes('ARCH DEMON') ||
    pc.includes('HIGH-CLASS') ||
    pc.includes('ELITE') ||
    pc.includes('ROYAL') ||
    pc.includes('CADRE') ||
    /(?:^|[\s(])A\+?(?:[\s)]|$)/.test(pc)
  ) {
    return 'A';
  }

  if (
    pc.includes('MIDDLE-CLASS') ||
    pc.includes('MID-CLASS') ||
    pc.includes('KNIGHT') ||
    pc.includes('CAPTAIN') ||
    pc.includes('UNIQUE') ||
    /(?:^|[\s(])B\+?(?:[\s)]|$)/.test(pc)
  ) {
    return 'B';
  }

  if (pc.includes('LOW-CLASS') || pc.includes('SOLDIER') || pc.includes('ADVENTURER') || /(?:^|[\s(])C\+?(?:[\s)]|$)/.test(pc)) {
    return 'C';
  }

  if (pc.includes('GOBLIN') || pc.includes('SLIME') || pc.includes('APPRENTICE') || pc.includes('ROOKIE') || /(?:^|[\s(])D\+?(?:[\s)]|$)/.test(pc)) {
    return 'D';
  }

  if (pc.includes('NOVICE') || pc.includes('SCOUT') || /(?:^|[\s(])E\+?(?:[\s)]|$)/.test(pc)) {
    return 'E';
  }

  if (/(?:^|[\s(])F\+?(?:[\s)]|$)/.test(pc)) {
    return 'F';
  }

  // Fallback by narrative tier
  switch (npc.tier) {
    case 'Ancient':
    case 'Protagonist':
      return 'SS';
    case 'Leader':
    case 'Antagonist':
      return 'S';
    case 'Commander':
    case 'Rival':
      return 'A';
    case 'Core Cast':
      return 'B';
    case 'Supporting':
      return npc.kind === 'boss' ? 'A' : npc.kind === 'monster' ? 'C' : 'C';
    default:
      return 'C';
  }
}

export function getEffectiveNpcRank(
  npc: NpcProfile,
  overrides?: Record<string, NpcRank>
): NpcRank {
  const override = overrides?.[npc.id];
  if (override && VALID_NPC_RANKS.has(override)) return override;
  return inferNpcRank(npc);
}

export function getNpcRankMeta(rank: NpcRank): NpcRankMeta {
  return RANK_META[rank] ?? RANK_META.C;
}

export function getRankSortIndex(rank: NpcRank): number {
  const idx = NPC_RANK_ORDER.indexOf(rank);
  return idx === -1 ? NPC_RANK_ORDER.length : idx;
}

export function groupNpcsByRank(
  npcs: NpcProfile[],
  overrides?: Record<string, NpcRank>
): Array<{ rank: NpcRank; meta: NpcRankMeta; npcs: NpcProfile[] }> {
  const buckets = new Map<NpcRank, NpcProfile[]>();
  for (const r of NPC_RANK_ORDER) {
    buckets.set(r, []);
  }
  for (const npc of npcs) {
    const rank = getEffectiveNpcRank(npc, overrides);
    const list = buckets.get(rank) ?? [];
    list.push(npc);
    buckets.set(rank, list);
  }
  return NPC_RANK_ORDER.map((rank) => ({
    rank,
    meta: getNpcRankMeta(rank),
    npcs: (buckets.get(rank) ?? []).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.npcs.length > 0);
}

export function resolveCampaignNpcs(
  campaign: Pick<Campaign, 'universeId' | 'dynamicNpcs'>
): NpcProfile[] {
  const universe = getUniverse(campaign.universeId);
  const dynamic = campaign.dynamicNpcs ?? [];
  const seen = new Set<string>();
  const combined: NpcProfile[] = [];
  for (const npc of [...dynamic, ...universe.npcs]) {
    if (!seen.has(npc.id)) {
      seen.add(npc.id);
      combined.push(npc);
    }
  }
  return combined;
}

export function resolveStartingLocationNpcIds(
  universeId: UniverseId,
  locationId: string,
  scenarioNpcIds: string[] = []
): string[] {
  const universe = getUniverse(universeId);
  const location = universe.locations.find((l) => l.id === locationId);
  if (!location) return scenarioNpcIds.slice(0, 4);

  // Only NPCs genuinely stationed in this location (plus scenario entries strictly mapped to this location)
  const validUniverseIds = new Set(universe.npcs.map((n) => n.id));
  const locationKeyIds = location.keyNpcs.filter((id) => validUniverseIds.has(id));
  const scenarioAtLocation = scenarioNpcIds.filter((id) => {
    if (!validUniverseIds.has(id)) return false;
    if (locationKeyIds.includes(id)) return true;
    const npc = universe.npcs.find((n) => n.id === id);
    if (!npc) return false;
    const locName = location.name.toLowerCase();
    const npcLoc = npc.location.toLowerCase();
    return (
      npcLoc.includes(locName) ||
      locName.includes(npcLoc) ||
      npcLoc.includes(location.region.toLowerCase())
    );
  });

  const merged = Array.from(new Set([...locationKeyIds, ...scenarioAtLocation]));
  return merged.length > 0 ? merged.slice(0, 6) : locationKeyIds.slice(0, 6);
}

export function estimateNpcHealth(npc: NpcProfile, overrides?: Record<string, NpcRank>): { current: number; max: number } {
  const rank = getEffectiveNpcRank(npc, overrides);
  const meta = getNpcRankMeta(rank);
  const kindBonus = npc.kind === 'boss' ? 1.35 : npc.kind === 'monster' ? 1.12 : 1;
  const max = Math.round(meta.baseHp * kindBonus);
  return { current: max, max };
}

export function getNpcKindLabel(kind?: NpcKind): string {
  switch (kind) {
    case 'monster':
      return 'Monster';
    case 'boss':
      return 'Boss';
    case 'faction_agent':
      return 'Faction Agent';
    default:
      return 'Character';
  }
}

export function getRelationshipTier(trust: number, respect = 0): {
  label: string;
  segment: number; // 1..8
  toneClass: string;
} {
  const score = Math.round(trust * 0.7 + respect * 0.3);
  if (score <= -60) return { label: 'Hostile', segment: 1, toneClass: 'text-rose-400' };
  if (score <= -30) return { label: 'Rival', segment: 2, toneClass: 'text-orange-300' };
  if (score <= -8) return { label: 'Wary', segment: 3, toneClass: 'text-amber-300' };
  if (score <= 15) return { label: 'Neutral', segment: 4, toneClass: 'text-[#d9d2c5]' };
  if (score <= 38) return { label: 'Warm', segment: 5, toneClass: 'text-sky-300' };
  if (score <= 60) return { label: 'Ally', segment: 6, toneClass: 'text-emerald-300' };
  if (score <= 82) return { label: 'Trusted', segment: 7, toneClass: 'text-[#f2d77e]' };
  return { label: 'Sworn', segment: 8, toneClass: 'text-[#fde68a]' };
}
