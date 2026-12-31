import type {
  Ability,
  Campaign,
  CharacterAttributes,
  CharacterProfile,
  DirectorSettings,
  EngineChangeEntry,
  InventoryItem,
  MemoryLayer,
  NpcKind,
  NpcProfile,
  NpcRank,
  NpcTier,
  QuestItem,
  RelationshipState,
  SkillProgress,
} from '../types';
import { getUniverse } from '../universes';
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from './character-engine';
import { formatWorldClock } from './timeline-engine';
import { getEffectiveNpcRank, normalizeNpcRank, resolveCampaignNpcs } from './npc-rank-engine';

const DIRECTOR_SETTINGS_KEY = 'lorebox_director_settings_v1';

export const DEFAULT_DIRECTOR_SETTINGS: DirectorSettings = {
  permissions: {
    playerProfile: true,
    levelAndStats: true,
    vitals: true,
    skillsAndAbilities: true,
    inventoryAndCurrency: true,
    questsAndStory: true,
    relationships: true,
    worldAndSpecialState: true,
    dynamicNpcsAndRanks: true,
  },
  maxLevelJumpPerTurn: 2,
  temperature: 0.86,
  tonePreset: 'balanced',
  lorebookDepth: 'standard',
  memoryDepth: 8,
  transcriptDepth: 8,
  perspective: 'Second person',
  customSystemPrompt: '',
  autoContinueHints: true,
  showEngineReceipts: true,
  openWorldFreedom: true,
};

export function loadDirectorSettings(): DirectorSettings {
  if (typeof window === 'undefined') return DEFAULT_DIRECTOR_SETTINGS;
  try {
    const raw = window.localStorage.getItem(DIRECTOR_SETTINGS_KEY);
    if (!raw) return DEFAULT_DIRECTOR_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<DirectorSettings>;
    return {
      ...DEFAULT_DIRECTOR_SETTINGS,
      ...parsed,
      permissions: {
        ...DEFAULT_DIRECTOR_SETTINGS.permissions,
        ...(parsed.permissions ?? {}),
      },
    };
  } catch {
    return DEFAULT_DIRECTOR_SETTINGS;
  }
}

export function saveDirectorSettings(settings: DirectorSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DIRECTOR_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues
  }
}

export interface DynamicNpcSpawnInput {
  id?: string;
  name: string;
  title?: string;
  race?: string;
  faction?: string;
  rank?: NpcRank | string;
  kind?: NpcKind;
  tier?: NpcTier;
  location?: string;
  personality?: string[];
  speechStyle?: string;
  appearance?: string;
  abilities?: string[];
  goals?: string;
  secrets?: string;
  initialRelation?: NpcProfile['initialRelation'];
  powerClass?: string;
  joinScene?: boolean;
}

export interface NpcRankUpdateInput {
  npcId?: string;
  npcName?: string;
  rank: NpcRank | string;
  reason?: string;
}

export interface EngineStatePatch {
  // Player Profile
  setName?: string;
  setAlias?: string;
  setTitle?: string;
  setFaction?: string;
  setAlignment?: string;
  setRace?: string;
  addTitles?: string[];
  addConditions?: string[];
  removeConditions?: string[];

  // Level / XP / Attributes
  xpDelta?: number;
  levelDelta?: number;
  setLevel?: number;
  existencePointsDelta?: number;
  reputationDelta?: number;
  currencyDelta?: number;
  attributeDeltas?: Partial<CharacterAttributes>;

  // Vitals
  hpDelta?: number;
  energyDelta?: number;
  restoreAll?: boolean;

  // Skills & Abilities
  grantSkills?: Array<{ name: string; category?: string; level?: number; rank?: SkillProgress['rank']; xpDelta?: number }>;
  skillXpDeltas?: Array<{ name: string; xpDelta: number }>;
  grantAbilities?: Array<{
    name: string;
    classification?: string;
    rarity?: Ability['rarity'];
    element?: string;
    description?: string;
    cost?: number;
    cooldown?: number;
  }>;
  abilityMasteryDeltas?: Array<{ name: string; delta: number }>;

  // Inventory
  grantItems?: Array<{
    name: string;
    category?: InventoryItem['category'];
    rarity?: InventoryItem['rarity'];
    quantity?: number;
    description?: string;
    effectText?: string;
    equipped?: boolean;
  }>;
  removeItems?: Array<{ name: string; quantity?: number }>;

  // Story & Quests
  setSceneTitle?: string;
  setObjective?: string;
  setLocationId?: string;
  setSubArea?: string;
  chapterDelta?: number;
  timeDeltaMinutes?: number;
  upsertQuests?: Array<{
    id?: string;
    title: string;
    type?: QuestItem['type'];
    status?: QuestItem['status'];
    issuer?: string;
    description?: string;
    reward?: string;
    completeObjectiveText?: string;
  }>;

  // Dynamic NPCs & Ranks
  newNpcs?: DynamicNpcSpawnInput[];
  npcRankUpdates?: NpcRankUpdateInput[];
  presentNpcAddIds?: string[];
  presentNpcRemoveIds?: string[];

  // Relationships
  relationshipDeltas?: Array<{
    npcId?: string;
    npcName: string;
    trustDelta?: number;
    respectDelta?: number;
    loyaltyDelta?: number;
    fearDelta?: number;
    suspicionDelta?: number;
    category?: RelationshipState['category'];
    note?: string;
    knownFact?: string;
  }>;

  // Memories & World Shifts
  newMemories?: Array<{
    title: string;
    summary: string;
    layer?: MemoryLayer;
    importance?: number;
    visibility?: 'public' | 'player' | 'npc_secret';
  }>;
  divergence?: {
    canonEventTitle: string;
    changeDescription: string;
    severity: 'Minor' | 'Major' | 'World-Shifting';
  } | null;

  // Special Universe Metrics
  specialStateDeltas?: {
    population?: number;
    food?: number;
    defense?: number;
    stability?: number;
    magicResearch?: number;
    sourceStability?: number;
    academicPoints?: number;
    sacredGearSync?: number;
    ratingWins?: number;
    ratingLosses?: number;
    addNamedFollowers?: string[];
    addInvestigations?: string[];
  };

  undoLastTurn?: boolean;
}

const RANK_ACCENTS: Record<NpcRank, string> = {
  SS: '#f2d77e',
  S: '#f59e0b',
  A: '#f43f5e',
  B: '#fb923c',
  C: '#38bdf8',
  D: '#34d399',
  E: '#94a3b8',
  F: '#a39e93',
};

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 32);
}

function skillRankForLevel(level: number): SkillProgress['rank'] {
  if (level >= 16) return 'Transcendent';
  if (level >= 12) return 'Grandmaster';
  if (level >= 9) return 'Master';
  if (level >= 7) return 'Expert';
  if (level >= 5) return 'Adept';
  if (level >= 3) return 'Apprentice';
  if (level >= 1) return 'Novice';
  return 'Untrained';
}

export function isEnginePatchEmpty(patch?: EngineStatePatch | null): boolean {
  if (!patch) return true;
  return Object.values(patch).every((v) => {
    if (v === undefined || v === null || v === false || v === 0) return false;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === 'object') return Object.keys(v).length === 0;
    return false;
  });
}

export interface AppliedPatchResult {
  campaign: Campaign;
  changes: EngineChangeEntry[];
}

export function applyEngineStatePatch(
  campaign: Campaign,
  patch: EngineStatePatch,
  settings: DirectorSettings = DEFAULT_DIRECTOR_SETTINGS
): AppliedPatchResult {
  const perms = settings.permissions;
  const changes: EngineChangeEntry[] = [];
  const nextChar: CharacterProfile = {
    ...campaign.character,
    baseAttributes: { ...campaign.character.baseAttributes },
    resources: campaign.character.resources.map((r) => ({ ...r })),
    skills: campaign.character.skills.map((s) => ({ ...s })),
    abilities: campaign.character.abilities.map((a) => ({ ...a })),
    inventory: campaign.character.inventory.map((i) => ({ ...i })),
    titles: [...campaign.character.titles],
    conditions: [...campaign.character.conditions],
  };

  let nextChapter = campaign.chapter;
  let nextSceneTitle = campaign.currentSceneTitle;
  let nextObjective = campaign.currentObjective;
  let nextLocationId = campaign.currentLocationId;
  let nextSubArea = campaign.currentSubArea;
  const nextVisited = new Set(campaign.visitedLocationIds ?? [campaign.currentLocationId]);
  const nextQuests = campaign.quests.map((q) => ({ ...q, objectives: q.objectives.map((o) => ({ ...o })) }));
  const nextDynamicNpcs = [...(campaign.dynamicNpcs ?? [])];
  const nextRankOverrides: Record<string, NpcRank> = { ...(campaign.npcRankOverrides ?? {}) };
  let nextPresentIds = [...campaign.presentNpcIds];
  const nextRels = campaign.relationships.map((r) => ({ ...r, knownFacts: [...r.knownFacts] }));
  const nextMemories = [...campaign.memories];
  const nextDivergences = [...campaign.divergences];
  const nextSpecial = { ...campaign.specialState };

  const universe = getUniverse(campaign.universeId);
  const currentLocation = universe.locations.find((l) => l.id === nextLocationId) ?? universe.locations[0];
  const clockLabel = formatWorldClock(campaign.clock);

  // 1. Player Profile
  if (perms.playerProfile) {
    if (patch.setName?.trim() && patch.setName.trim() !== nextChar.name) {
      nextChar.name = patch.setName.trim();
      changes.push({ category: 'profile', label: `Name set to ${nextChar.name}` });
    }
    if (patch.setAlias?.trim()) {
      nextChar.alias = patch.setAlias.trim();
      changes.push({ category: 'profile', label: `Alias: ${nextChar.alias}` });
    }
    if (patch.setTitle?.trim() && patch.setTitle.trim() !== nextChar.title) {
      nextChar.title = patch.setTitle.trim();
      if (!nextChar.titles.includes(nextChar.title)) nextChar.titles.push(nextChar.title);
      changes.push({ category: 'profile', label: `Title: ${nextChar.title}` });
    }
    if (patch.setFaction?.trim() && patch.setFaction.trim() !== nextChar.faction) {
      nextChar.faction = patch.setFaction.trim();
      changes.push({ category: 'profile', label: `Faction: ${nextChar.faction}` });
    }
    if (patch.setAlignment?.trim()) {
      nextChar.alignment = patch.setAlignment.trim();
      changes.push({ category: 'profile', label: `Alignment: ${nextChar.alignment}` });
    }
    if (patch.setRace?.trim() && patch.setRace.trim() !== nextChar.race) {
      nextChar.race = patch.setRace.trim();
      changes.push({ category: 'profile', label: `Evolved race: ${nextChar.race}` });
    }
    if (Array.isArray(patch.addTitles)) {
      for (const title of patch.addTitles) {
        const clean = title?.trim();
        if (clean && !nextChar.titles.includes(clean)) {
          nextChar.titles.push(clean);
          changes.push({ category: 'profile', label: `Earned title: ${clean}` });
        }
      }
    }
    if (Array.isArray(patch.addConditions)) {
      for (const cond of patch.addConditions) {
        const clean = cond?.trim();
        if (clean && !nextChar.conditions.includes(clean)) {
          nextChar.conditions.push(clean);
          changes.push({ category: 'profile', label: `Condition: ${clean}` });
        }
      }
    }
    if (Array.isArray(patch.removeConditions)) {
      for (const cond of patch.removeConditions) {
        const lower = cond?.trim().toLowerCase();
        if (!lower) continue;
        const before = nextChar.conditions.length;
        nextChar.conditions = nextChar.conditions.filter((c) => c.toLowerCase() !== lower);
        if (nextChar.conditions.length < before) {
          changes.push({ category: 'profile', label: `Cleared condition: ${cond.trim()}` });
        }
      }
    }
  }

  // 2. Level, XP, Attributes, EP, Currency
  if (perms.levelAndStats) {
    if (typeof patch.xpDelta === 'number' && patch.xpDelta !== 0) {
      let totalXp = Math.max(0, nextChar.xp + Math.round(patch.xpDelta));
      let xpNeed = nextChar.xpToNextLevel ?? 250;
      let levelsGained = 0;
      while (totalXp >= xpNeed && levelsGained < Math.max(1, settings.maxLevelJumpPerTurn)) {
        totalXp -= xpNeed;
        nextChar.level += 1;
        levelsGained += 1;
        xpNeed = Math.round(xpNeed * 1.25);
        nextChar.levelUpChoicesPending = (nextChar.levelUpChoicesPending ?? 0) + 1;
      }
      nextChar.xp = totalXp;
      nextChar.xpToNextLevel = xpNeed;
      changes.push({
        category: 'level',
        label: levelsGained > 0 ? `+${Math.round(patch.xpDelta)} XP · Level ${nextChar.level}` : `+${Math.round(patch.xpDelta)} XP`,
      });
    }

    if (typeof patch.setLevel === 'number' && Number.isFinite(patch.setLevel)) {
      const target = Math.max(1, Math.round(patch.setLevel));
      const clampedDelta = Math.max(
        -settings.maxLevelJumpPerTurn,
        Math.min(settings.maxLevelJumpPerTurn, target - nextChar.level)
      );
      if (clampedDelta !== 0) {
        nextChar.level = Math.max(1, nextChar.level + clampedDelta);
        if (clampedDelta > 0) {
          nextChar.levelUpChoicesPending = (nextChar.levelUpChoicesPending ?? 0) + clampedDelta;
        }
        changes.push({ category: 'level', label: `Level set to ${nextChar.level}` });
      }
    } else if (typeof patch.levelDelta === 'number' && patch.levelDelta !== 0) {
      const clamped = Math.max(
        -settings.maxLevelJumpPerTurn,
        Math.min(settings.maxLevelJumpPerTurn, Math.round(patch.levelDelta))
      );
      if (clamped !== 0) {
        nextChar.level = Math.max(1, nextChar.level + clamped);
        if (clamped > 0) {
          nextChar.levelUpChoicesPending = (nextChar.levelUpChoicesPending ?? 0) + clamped;
        }
        changes.push({ category: 'level', label: `Level ${clamped > 0 ? '+' : ''}${clamped} (Lv.${nextChar.level})` });
      }
    }

    if (typeof patch.existencePointsDelta === 'number' && patch.existencePointsDelta !== 0) {
      nextChar.existencePoints = Math.max(0, (nextChar.existencePoints ?? 2500) + Math.round(patch.existencePointsDelta));
      changes.push({
        category: 'level',
        label: `${patch.existencePointsDelta > 0 ? '+' : ''}${Math.round(patch.existencePointsDelta)} EP`,
      });
    }

    if (typeof patch.reputationDelta === 'number' && patch.reputationDelta !== 0) {
      nextChar.reputation += Math.round(patch.reputationDelta);
      changes.push({
        category: 'level',
        label: `Reputation ${patch.reputationDelta > 0 ? '+' : ''}${Math.round(patch.reputationDelta)}`,
      });
    }

    if (patch.attributeDeltas) {
      for (const key of ATTRIBUTE_KEYS) {
        const d = patch.attributeDeltas[key];
        if (typeof d === 'number' && d !== 0) {
          const rounded = Math.max(-5, Math.min(10, Math.round(d)));
          nextChar.baseAttributes[key] = Math.max(1, nextChar.baseAttributes[key] + rounded);
          changes.push({
            category: 'level',
            label: `${ATTRIBUTE_LABELS[key]} ${rounded > 0 ? '+' : ''}${rounded}`,
          });
        }
      }
    }
  }

  // 3. Vitals
  if (perms.vitals) {
    if (patch.restoreAll) {
      nextChar.resources = nextChar.resources.map((r) => ({ ...r, current: r.max }));
      changes.push({ category: 'vitals', label: 'All vitals restored' });
    } else {
      if (typeof patch.hpDelta === 'number' && patch.hpDelta !== 0) {
        nextChar.resources = nextChar.resources.map((r) =>
          r.key === 'hp' ? { ...r, current: Math.max(0, Math.min(r.max, r.current + Math.round(patch.hpDelta!))) } : r
        );
        changes.push({
          category: 'vitals',
          label: `${patch.hpDelta > 0 ? '+' : ''}${Math.round(patch.hpDelta)} HP`,
        });
      }
      if (typeof patch.energyDelta === 'number' && patch.energyDelta !== 0) {
        const idx = nextChar.resources.findIndex((r) => r.key !== 'hp');
        if (idx >= 0) {
          const res = nextChar.resources[idx];
          nextChar.resources[idx] = {
            ...res,
            current: Math.max(0, Math.min(res.max, res.current + Math.round(patch.energyDelta))),
          };
          changes.push({
            category: 'vitals',
            label: `${patch.energyDelta > 0 ? '+' : ''}${Math.round(patch.energyDelta)} ${res.label}`,
          });
        }
      }
    }
  }

  // 4. Skills & Abilities
  if (perms.skillsAndAbilities) {
    if (Array.isArray(patch.grantSkills)) {
      for (const sk of patch.grantSkills) {
        const name = sk?.name?.trim();
        if (!name) continue;
        const existingIdx = nextChar.skills.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
        if (existingIdx >= 0) {
          const ex = nextChar.skills[existingIdx];
          const addXp = sk.xpDelta ?? 35;
          let lv = ex.level;
          let xp = ex.xp + addXp;
          let need = ex.xpToNext;
          while (xp >= need) {
            xp -= need;
            lv += 1;
            need = Math.round(need * 1.25);
          }
          nextChar.skills[existingIdx] = {
            ...ex,
            level: sk.level ? Math.max(lv, sk.level) : lv,
            rank: sk.rank ?? skillRankForLevel(sk.level ? Math.max(lv, sk.level) : lv),
            xp,
            xpToNext: need,
          };
          changes.push({ category: 'skill', label: `${ex.name} +${addXp} XP` });
        } else {
          const lv = Math.max(1, sk.level ?? 1);
          nextChar.skills.push({
            id: `sk_ai_${slugifyId(name)}_${Date.now().toString(36).slice(-3)}`,
            name,
            category: (sk.category ?? 'GENERAL').toUpperCase(),
            rank: sk.rank ?? skillRankForLevel(lv),
            level: lv,
            xp: sk.xpDelta ?? 0,
            xpToNext: 120 + lv * 25,
          });
          changes.push({ category: 'skill', label: `Learned skill: ${name}` });
        }
      }
    }

    if (Array.isArray(patch.skillXpDeltas)) {
      for (const sd of patch.skillXpDeltas) {
        const name = sd?.name?.trim();
        if (!name || !sd.xpDelta) continue;
        const idx = nextChar.skills.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
        if (idx >= 0) {
          const ex = nextChar.skills[idx];
          let lv = ex.level;
          let xp = ex.xp + Math.round(sd.xpDelta);
          let need = ex.xpToNext;
          while (xp >= need) {
            xp -= need;
            lv += 1;
            need = Math.round(need * 1.25);
          }
          nextChar.skills[idx] = { ...ex, level: lv, rank: skillRankForLevel(lv), xp, xpToNext: need };
          changes.push({ category: 'skill', label: `${ex.name} +${Math.round(sd.xpDelta)} XP` });
        }
      }
    }

    if (Array.isArray(patch.grantAbilities)) {
      const energyKey = nextChar.resources.find((r) => r.key !== 'hp')?.key ?? 'magicules';
      for (const ab of patch.grantAbilities) {
        const name = ab?.name?.trim();
        if (!name) continue;
        if (nextChar.abilities.some((x) => x.name.toLowerCase() === name.toLowerCase())) continue;
        nextChar.abilities.push({
          id: `ab_ai_${slugifyId(name)}_${Date.now().toString(36).slice(-3)}`,
          name,
          classification: ab.classification ?? 'Extra Skill',
          rarity: ab.rarity ?? 'Rare',
          element: ab.element ?? 'Arcane',
          description: ab.description ?? 'Awakened during play.',
          resourceType: energyKey,
          cost: Math.max(0, ab.cost ?? 20),
          cooldown: Math.max(0, ab.cooldown ?? 1),
          currentCooldown: 0,
          mastery: 12,
          checkBonus: 88,
          weakness: 'High energy draw under sustained strain.',
          techniques: [],
        });
        changes.push({ category: 'ability', label: `Unlocked ability: ${name}` });
      }
    }

    if (Array.isArray(patch.abilityMasteryDeltas)) {
      for (const md of patch.abilityMasteryDeltas) {
        const name = md?.name?.trim();
        if (!name || !md.delta) continue;
        const idx = nextChar.abilities.findIndex((a) => a.name.toLowerCase() === name.toLowerCase());
        if (idx >= 0) {
          const cur = nextChar.abilities[idx];
          nextChar.abilities[idx] = {
            ...cur,
            mastery: Math.max(0, Math.min(100, cur.mastery + Math.round(md.delta))),
          };
          changes.push({ category: 'ability', label: `${cur.name} mastery +${Math.round(md.delta)}%` });
        }
      }
    }
  }

  // 5. Inventory & Currency
  if (perms.inventoryAndCurrency) {
    if (typeof patch.currencyDelta === 'number' && patch.currencyDelta !== 0) {
      nextChar.currency = Math.max(0, nextChar.currency + Math.round(patch.currencyDelta));
      changes.push({
        category: 'inventory',
        label: `${patch.currencyDelta > 0 ? '+' : ''}${Math.round(patch.currencyDelta)} ${nextChar.currencyLabel}`,
      });
    }

    if (Array.isArray(patch.grantItems)) {
      for (const it of patch.grantItems) {
        const name = it?.name?.trim();
        if (!name) continue;
        const qty = Math.max(1, Math.round(it.quantity ?? 1));
        const idx = nextChar.inventory.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
        if (idx >= 0) {
          nextChar.inventory[idx] = {
            ...nextChar.inventory[idx],
            quantity: nextChar.inventory[idx].quantity + qty,
          };
        } else {
          nextChar.inventory.unshift({
            id: `it_ai_${slugifyId(name)}_${Date.now().toString(36).slice(-3)}`,
            name,
            category: it.category ?? 'Artifact',
            rarity: it.rarity ?? 'Rare',
            quantity: qty,
            equipped: Boolean(it.equipped),
            description: it.description ?? 'Acquired during your chronicle.',
            effectText: it.effectText,
          });
        }
        changes.push({ category: 'inventory', label: `Gained ${name}${qty > 1 ? ` ×${qty}` : ''}` });
      }
    }

    if (Array.isArray(patch.removeItems)) {
      for (const rem of patch.removeItems) {
        const lower = rem?.name?.trim().toLowerCase();
        if (!lower) continue;
        const idx = nextChar.inventory.findIndex((x) => x.name.toLowerCase() === lower);
        if (idx >= 0) {
          const drop = Math.max(1, Math.round(rem.quantity ?? 1));
          const left = nextChar.inventory[idx].quantity - drop;
          const itemName = nextChar.inventory[idx].name;
          if (left <= 0) {
            nextChar.inventory.splice(idx, 1);
          } else {
            nextChar.inventory[idx] = { ...nextChar.inventory[idx], quantity: left };
          }
          changes.push({ category: 'inventory', label: `Used/lost ${itemName}` });
        }
      }
    }
  }

  // 6. Quests & Story Flow
  if (perms.questsAndStory) {
    if (patch.setSceneTitle?.trim() && patch.setSceneTitle.trim() !== nextSceneTitle) {
      nextSceneTitle = patch.setSceneTitle.trim();
      changes.push({ category: 'story', label: `Scene: ${nextSceneTitle}` });
    }
    if (patch.setObjective?.trim() && patch.setObjective.trim() !== nextObjective) {
      nextObjective = patch.setObjective.trim();
      changes.push({ category: 'quest', label: `Objective: ${nextObjective}` });
    }
    if (typeof patch.chapterDelta === 'number' && patch.chapterDelta > 0) {
      nextChapter += Math.round(patch.chapterDelta);
      changes.push({ category: 'story', label: `Chapter ${nextChapter}` });
    }
    if (patch.setLocationId?.trim()) {
      const dest = universe.locations.find(
        (l) => l.id === patch.setLocationId || l.name.toLowerCase() === patch.setLocationId!.trim().toLowerCase()
      );
      if (dest && dest.id !== nextLocationId) {
        nextLocationId = dest.id;
        nextVisited.add(dest.id);
        changes.push({ category: 'story', label: `Moved to ${dest.name}` });
      }
    }
    if (patch.setSubArea?.trim()) {
      nextSubArea = patch.setSubArea.trim();
    }
    if (Array.isArray(patch.upsertQuests)) {
      for (const q of patch.upsertQuests) {
        const title = q?.title?.trim();
        if (!title) continue;
        const idx = nextQuests.findIndex(
          (x) => (q.id && x.id === q.id) || x.title.toLowerCase() === title.toLowerCase()
        );
        if (idx >= 0) {
          const cur = nextQuests[idx];
          if (q.status) cur.status = q.status;
          if (q.description) cur.description = q.description;
          if (q.completeObjectiveText) {
            const needle = q.completeObjectiveText.toLowerCase();
            cur.objectives = cur.objectives.map((o) =>
              o.text.toLowerCase().includes(needle) ? { ...o, done: true } : o
            );
          }
          changes.push({ category: 'quest', label: `Updated quest: ${cur.title}` });
        } else {
          nextQuests.unshift({
            id: q.id || `q_ai_${slugifyId(title)}`,
            title,
            type: q.type ?? 'Side',
            status: q.status ?? 'Active',
            issuer: q.issuer ?? 'Open World',
            description: q.description ?? 'A new thread opened from your choices.',
            objectives: [{ id: `obj_${Date.now().toString(36)}`, text: q.description ?? title, done: false }],
            reward: q.reward ?? '+120 XP · Influence',
            arcId: campaign.activeArcId,
          });
          changes.push({ category: 'quest', label: `New quest: ${title}` });
        }
      }
    }
  }

  // 7. Dynamic NPC / Monster Creation & F–SS Rank Grouping
  if (perms.dynamicNpcsAndRanks) {
    if (Array.isArray(patch.newNpcs)) {
      for (const raw of patch.newNpcs) {
        const name = raw?.name?.trim();
        if (!name) continue;
        const existingPool = [...nextDynamicNpcs, ...universe.npcs];
        const dup = existingPool.find(
          (n) =>
            n.name.toLowerCase() === name.toLowerCase() ||
            (raw.id && n.id === raw.id)
        );
        if (dup) {
          if (raw.joinScene !== false && !nextPresentIds.includes(dup.id)) {
            nextPresentIds.push(dup.id);
          }
          const newRank = normalizeNpcRank(raw.rank);
          if (newRank) {
            nextRankOverrides[dup.id] = newRank;
            changes.push({ category: 'npc', label: `Ranked ${dup.name} as ${newRank}` });
          }
          continue;
        }

        const rank = normalizeNpcRank(raw.rank) ?? (raw.kind === 'boss' ? 'A' : raw.kind === 'monster' ? 'C' : 'C');
        const id = raw.id?.trim() || `dyn_${slugifyId(name)}_${Date.now().toString(36).slice(-4)}`;
        const kind: NpcKind = raw.kind ?? 'character';
        const monogram = name
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);

        const created: NpcProfile = {
          id,
          universeId: campaign.universeId,
          name,
          title: raw.title?.trim() || (kind === 'monster' ? 'Roaming Threat' : kind === 'boss' ? 'Boss Encounter' : 'Original Encounter'),
          race: raw.race?.trim() || (kind === 'monster' ? 'Monster' : 'Unknown'),
          faction: raw.faction?.trim() || (kind === 'monster' || kind === 'boss' ? 'Wild / Unaligned' : 'Independent'),
          tier: raw.tier ?? (rank === 'SS' ? 'Ancient' : rank === 'S' ? 'Leader' : rank === 'A' ? 'Rival' : 'Supporting'),
          rank,
          kind,
          isDynamic: true,
          createdByTurn: campaign.turnCount,
          location: raw.location?.trim() || currentLocation.name,
          eras: [campaign.eraId],
          personality: Array.isArray(raw.personality) && raw.personality.length > 0 ? raw.personality : ['Autonomous', 'Unpredictable'],
          speechStyle: raw.speechStyle?.trim() || (kind === 'monster' ? 'Low growls and predatory tension.' : 'Speaks freely with independent motives.'),
          appearance: raw.appearance?.trim() || `A distinctive ${rank}-rank ${kind === 'monster' ? 'beast' : 'figure'} appearing in ${currentLocation.name}.`,
          abilities: Array.isArray(raw.abilities) && raw.abilities.length > 0 ? raw.abilities : ['Signature Strike'],
          goals: raw.goals?.trim() || 'Pursue their own agenda in this changing world.',
          secrets: raw.secrets?.trim() || 'Motives are not yet fully revealed.',
          initialRelation: raw.initialRelation ?? (kind === 'monster' || kind === 'boss' ? 'Hostile' : 'Neutral'),
          canonRole: `Story-original ${kind} introduced on Turn ${campaign.turnCount}.`,
          powerClass: raw.powerClass?.trim() || `${rank} Rank`,
          monogram: monogram || 'NP',
          accentHex: RANK_ACCENTS[rank],
        };

        nextDynamicNpcs.unshift(created);
        nextRankOverrides[id] = rank;
        if (raw.joinScene !== false && !nextPresentIds.includes(id)) {
          nextPresentIds.push(id);
        }
        if (!nextRels.some((r) => r.npcId === id)) {
          nextRels.push({
            npcId: id,
            npcName: name,
            category: created.initialRelation === 'Hostile' ? 'Enemy' : 'Stranger',
            trust: created.initialRelation === 'Hostile' ? -45 : created.initialRelation === 'Ally' ? 25 : 0,
            respect: rank === 'S' || rank === 'SS' ? 18 : 5,
            loyalty: 0,
            fear: rank === 'S' || rank === 'SS' ? 12 : 0,
            suspicion: created.initialRelation === 'Hostile' ? 45 : 15,
            familiarity: 10,
            notes: created.goals,
            lastInteraction: clockLabel,
            knownFacts: [`Appeared at ${currentLocation.name} on Turn ${campaign.turnCount}.`],
          });
        }
        changes.push({
          category: 'npc',
          label: `Spawned ${name} (${rank} Rank ${kind === 'character' ? 'NPC' : kind})`,
        });
      }
    }

    if (Array.isArray(patch.npcRankUpdates)) {
      const pool = resolveCampaignNpcs({ universeId: campaign.universeId, dynamicNpcs: nextDynamicNpcs });
      for (const upd of patch.npcRankUpdates) {
        const normalized = normalizeNpcRank(upd?.rank);
        if (!normalized) continue;
        const target = pool.find(
          (n) =>
            (upd.npcId && n.id === upd.npcId) ||
            (upd.npcName && n.name.toLowerCase() === upd.npcName.trim().toLowerCase())
        );
        if (!target) continue;
        const prev = getEffectiveNpcRank(target, nextRankOverrides);
        if (prev !== normalized) {
          nextRankOverrides[target.id] = normalized;
          changes.push({
            category: 'npc',
            label: `${target.name} ranked ${prev} → ${normalized}`,
            detail: upd.reason,
          });
        }
      }
    }

    if (Array.isArray(patch.presentNpcAddIds)) {
      for (const id of patch.presentNpcAddIds) {
        if (id && !nextPresentIds.includes(id)) nextPresentIds.push(id);
      }
    }
    if (Array.isArray(patch.presentNpcRemoveIds)) {
      const dropSet = new Set(patch.presentNpcRemoveIds);
      nextPresentIds = nextPresentIds.filter((id) => !dropSet.has(id));
    }
  }

  // 8. Relationships (matches both canon AND dynamic NPCs!)
  if (perms.relationships && Array.isArray(patch.relationshipDeltas)) {
    const pool = resolveCampaignNpcs({ universeId: campaign.universeId, dynamicNpcs: nextDynamicNpcs });
    for (const delta of patch.relationshipDeltas) {
      const npcObj = pool.find(
        (n) =>
          (delta.npcId && n.id === delta.npcId) ||
          n.name.toLowerCase() === delta.npcName?.trim().toLowerCase()
      );
      const targetId = npcObj?.id ?? delta.npcId ?? slugifyId(delta.npcName);
      const targetName = npcObj?.name ?? delta.npcName;
      let idx = nextRels.findIndex((r) => r.npcId === targetId || r.npcName.toLowerCase() === targetName.toLowerCase());
      if (idx === -1) {
        nextRels.push({
          npcId: targetId,
          npcName: targetName,
          category: delta.category ?? 'Acquaintance',
          trust: 0,
          respect: 0,
          loyalty: 0,
          fear: 0,
          suspicion: 0,
          familiarity: 8,
          notes: delta.note ?? '',
          lastInteraction: clockLabel,
          knownFacts: [],
        });
        idx = nextRels.length - 1;
      }

      const rel = nextRels[idx];
      const trustDelta = Math.round(delta.trustDelta ?? 0);
      const respectDelta = Math.round(delta.respectDelta ?? 0);
      rel.trust = Math.max(-100, Math.min(100, rel.trust + trustDelta));
      rel.respect = Math.max(-100, Math.min(100, rel.respect + respectDelta));
      rel.loyalty = Math.max(-100, Math.min(100, rel.loyalty + Math.round(delta.loyaltyDelta ?? 0)));
      rel.fear = Math.max(0, Math.min(100, rel.fear + Math.round(delta.fearDelta ?? 0)));
      rel.suspicion = Math.max(0, Math.min(100, rel.suspicion + Math.round(delta.suspicionDelta ?? 0)));
      rel.familiarity = Math.min(100, rel.familiarity + 4);
      rel.lastInteraction = clockLabel;
      if (delta.category) rel.category = delta.category;
      if (delta.note) rel.notes = delta.note;
      if (delta.knownFact && !rel.knownFacts.includes(delta.knownFact)) {
        rel.knownFacts.push(delta.knownFact);
      }
      if (trustDelta !== 0 || respectDelta !== 0) {
        const parts: string[] = [];
        if (trustDelta !== 0) parts.push(`Trust ${trustDelta > 0 ? '+' : ''}${trustDelta}`);
        if (respectDelta !== 0) parts.push(`Respect ${respectDelta > 0 ? '+' : ''}${respectDelta}`);
        changes.push({ category: 'relationship', label: `${targetName}: ${parts.join(' · ')}` });
      }
    }
  }

  // 9. Memories & World Shifts
  if (Array.isArray(patch.newMemories)) {
    for (const mem of patch.newMemories) {
      if (!mem?.title?.trim() || !mem?.summary?.trim()) continue;
      nextMemories.unshift({
        id: `mem_ai_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        campaignId: campaign.id,
        branchId: campaign.activeBranchId,
        layer: mem.layer ?? 'episodic',
        title: mem.title.trim(),
        summary: mem.summary.trim(),
        storyDate: clockLabel,
        chapter: nextChapter,
        location: currentLocation.name,
        participants: [nextChar.name],
        importance: typeof mem.importance === 'number' ? mem.importance : 6,
        emotionalWeight: 5,
        pinned: false,
        invalidated: false,
        visibility: mem.visibility ?? 'public',
        createdAt: new Date().toISOString(),
      });
      changes.push({ category: 'memory', label: `Logged memory: ${mem.title.trim()}` });
    }
  }

  if (patch.divergence?.canonEventTitle) {
    nextDivergences.unshift({
      id: `div_${Date.now().toString(36)}`,
      storyDate: clockLabel,
      arcId: campaign.activeArcId,
      canonEventTitle: patch.divergence.canonEventTitle,
      changeDescription: patch.divergence.changeDescription || 'History shifted freely from original lore.',
      severity: patch.divergence.severity || 'Minor',
      affectedNpcs: nextPresentIds,
    });
    changes.push({
      category: 'divergence',
      label: `World Shift: ${patch.divergence.canonEventTitle}`,
      detail: patch.divergence.severity,
    });
  }

  // 10. Universe Special State
  if (perms.worldAndSpecialState && patch.specialStateDeltas) {
    const s = patch.specialStateDeltas;
    const keys: Array<keyof typeof s> = [
      'population',
      'food',
      'defense',
      'stability',
      'magicResearch',
      'sourceStability',
      'academicPoints',
      'sacredGearSync',
      'ratingWins',
      'ratingLosses',
    ];
    for (const k of keys) {
      const val = s[k];
      if (typeof val === 'number' && val !== 0) {
        const cur = typeof nextSpecial[k] === 'number' ? (nextSpecial[k] as number) : 0;
        (nextSpecial as Record<string, unknown>)[k] = Math.max(0, cur + Math.round(val));
        changes.push({ category: 'world', label: `${k} ${val > 0 ? '+' : ''}${Math.round(val)}` });
      }
    }
    if (Array.isArray(s.addNamedFollowers) && s.addNamedFollowers.length > 0) {
      nextSpecial.namedFollowers = Array.from(
        new Set([...(nextSpecial.namedFollowers ?? []), ...s.addNamedFollowers])
      );
    }
    if (Array.isArray(s.addInvestigations) && s.addInvestigations.length > 0) {
      nextSpecial.investigations = Array.from(
        new Set([...(nextSpecial.investigations ?? []), ...s.addInvestigations])
      );
    }
  }

  return {
    campaign: {
      ...campaign,
      character: nextChar,
      chapter: nextChapter,
      currentSceneTitle: nextSceneTitle,
      currentObjective: nextObjective,
      currentLocationId: nextLocationId,
      currentSubArea: nextSubArea,
      visitedLocationIds: Array.from(nextVisited),
      quests: nextQuests,
      dynamicNpcs: nextDynamicNpcs,
      npcRankOverrides: nextRankOverrides,
      presentNpcIds: nextPresentIds,
      relationships: nextRels,
      memories: nextMemories,
      divergences: nextDivergences,
      specialState: nextSpecial,
    },
    changes,
  };
}
