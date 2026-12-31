import type {
  Ability,
  Campaign,
  CharacterAttributes,
  CharacterProfile,
  InventoryItem,
  LevelUpChoice,
  UniverseId,
} from '../types';
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from './character-engine';

export interface SubAreaInfo {
  id: string;
  name: string;
  tag: string;
  description: string;
}

export interface AssistantStatePatch {
  hpDelta?: number;
  energyDelta?: number;
  xpDelta?: number;
  levelDelta?: number;
  currencyDelta?: number;
  attributeDeltas?: Partial<CharacterAttributes>;
  setObjective?: string;
  grantItem?: {
    name: string;
    category?: InventoryItem['category'];
    rarity?: InventoryItem['rarity'];
    description?: string;
    effectText?: string;
  };
  grantAbility?: {
    name: string;
    classification?: string;
    element?: string;
    description?: string;
    cost?: number;
    cooldown?: number;
  };
  undoLastTurn?: boolean;
}

const UNIVERSE_BACKDROPS: Record<UniverseId, string> = {
  slime: '/images/slime-backdrop.jpg',
  misfit: '/images/misfit-backdrop.jpg',
  dxd: '/images/dxd-backdrop.jpg',
};

const DEFAULT_PORTRAITS: Record<UniverseId, string> = {
  slime: '/images/portrait-slime.jpg',
  misfit: '/images/portrait-misfit.jpg',
  dxd: '/images/portrait-dxd.jpg',
};

export function getUniverseBackdrop(universeId: UniverseId): string {
  return UNIVERSE_BACKDROPS[universeId] ?? UNIVERSE_BACKDROPS.slime;
}

export function getDefaultPortrait(universeId: UniverseId): string {
  return DEFAULT_PORTRAITS[universeId] ?? DEFAULT_PORTRAITS.slime;
}

export function generateLevelUpChoices(character: CharacterProfile): LevelUpChoice[] {
  const energyRes = character.resources.find((r) => r.key !== 'hp') ?? character.resources[0];
  return [
    {
      id: 'lu_martial',
      title: 'Combat Breakthrough',
      category: 'Attribute',
      badge: '+3 STR · +2 AGI',
      description: 'Sharpen kinetic force, blade reflexes, and defensive parries under pressure.',
      statDelta: { strength: 3, agility: 2 },
    },
    {
      id: 'lu_arcane',
      title: 'Arcane Depth Expansion',
      category: 'Attribute',
      badge: '+3 MAG · +2 CTRL',
      description: 'Deepen internal magicule/source density and accelerate spell-circle weave speed.',
      statDelta: { magicPower: 3, magicControl: 2 },
    },
    {
      id: 'lu_vitality',
      title: 'Sovereign Vessel Surge',
      category: 'Resource',
      badge: `+35 HP · +40 ${energyRes.label}`,
      description: 'Permanently expand physical vitality and primary energy reserves.',
      resourceBonus: { key: energyRes.key, amount: 40 },
      statDelta: { endurance: 2, durability: 2 },
    },
    {
      id: 'lu_trait',
      title: 'Tactician’s Presence',
      category: 'Trait',
      badge: 'New Trait · +3 PER · +2 CHA',
      description: 'Unlock a permanent composure trait improving negotiation checks and aura reading.',
      statDelta: { perception: 3, charisma: 2 },
      grantTrait: {
        id: `tr_lu_${character.level + 1}`,
        name: 'Sovereign Composure',
        category: 'PERSONAL TRAITS',
        description: 'Your steady gaze calms allies and unsettles ambitious rivals in diplomatic and combat exchanges.',
        bonuses: [
          { label: 'Perception', delta: 3 },
          { label: 'Charisma', delta: 2 },
        ],
        unlocked: true,
      },
    },
  ];
}

export function applyLevelUpChoice(character: CharacterProfile, choice: LevelUpChoice): CharacterProfile {
  const nextAttrs: CharacterAttributes = { ...character.baseAttributes };
  if (choice.statDelta) {
    for (const key of ATTRIBUTE_KEYS) {
      const d = choice.statDelta[key];
      if (typeof d === 'number') {
        nextAttrs[key] += d;
      }
    }
  }

  let nextResources = character.resources.map((r) => ({ ...r }));
  if (choice.resourceBonus) {
    nextResources = nextResources.map((r) => {
      if (r.key === 'hp') {
        return { ...r, max: r.max + 35, current: Math.min(r.max + 35, r.current + 35) };
      }
      if (r.key === choice.resourceBonus?.key) {
        return {
          ...r,
          max: r.max + choice.resourceBonus.amount,
          current: Math.min(r.max + choice.resourceBonus.amount, r.current + choice.resourceBonus.amount),
        };
      }
      return r;
    });
  }

  const nextTraits = choice.grantTrait
    ? [...(character.traits ?? []), choice.grantTrait]
    : character.traits ?? [];

  const nextAbilities = choice.grantAbility
    ? [...character.abilities, choice.grantAbility]
    : character.abilities;

  return {
    ...character,
    baseAttributes: nextAttrs,
    resources: nextResources,
    traits: nextTraits,
    abilities: nextAbilities,
    existencePoints: (character.existencePoints ?? 2500) + 1200,
    levelUpChoicesPending: Math.max(0, (character.levelUpChoicesPending ?? 0) - 1),
  };
}

export function unlockCharacterTrait(character: CharacterProfile, traitId: string): CharacterProfile {
  const pool = character.unlockableTraits ?? [];
  const found = pool.find((t) => t.id === traitId);
  if (!found) return character;

  return {
    ...character,
    traits: [...(character.traits ?? []), { ...found, unlocked: true }],
    unlockableTraits: pool.filter((t) => t.id !== traitId),
    existencePoints: (character.existencePoints ?? 2500) + 600,
  };
}

export function learnCharacterAbility(character: CharacterProfile, abilityId: string): CharacterProfile {
  const pool = character.learnableAbilities ?? [];
  const found = pool.find((a) => a.id === abilityId);
  if (!found) return character;

  return {
    ...character,
    abilities: [...character.abilities, found],
    learnableAbilities: pool.filter((a) => a.id !== abilityId),
    existencePoints: (character.existencePoints ?? 2500) + 950,
  };
}

/**
 * Push a compact snapshot onto the campaign undo stack (max 15 entries to protect storage).
 */
export function pushUndoSnapshot(campaign: Campaign, label: string): Campaign {
  const { undoStack: _omit, ...rest } = campaign;
  void _omit;
  const entry = {
    id: `undo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    turnNumber: campaign.turnCount,
    label,
    createdAt: new Date().toISOString(),
    snapshotJson: JSON.stringify(rest),
  };
  return {
    ...campaign,
    undoStack: [entry, ...(campaign.undoStack ?? [])].slice(0, 15),
  };
}

/**
 * Restore the most recent snapshot from the undo stack, preserving assistant chat history.
 */
export function popUndoSnapshot(campaign: Campaign): { restored: Campaign; undoneLabel: string } | null {
  const stack = campaign.undoStack ?? [];
  if (stack.length === 0) return null;
  const [latest, ...remaining] = stack;
  const parsed = JSON.parse(latest.snapshotJson) as Omit<Campaign, 'undoStack'>;
  return {
    undoneLabel: latest.label,
    restored: {
      ...parsed,
      assistantMessages: campaign.assistantMessages,
      studioMode: campaign.studioMode,
      undoStack: remaining,
    },
  };
}

/**
 * Applies structured GM Assistant / Studio Mode patches cleanly and returns an audit trail.
 */
export function applyAssistantStatePatch(
  campaign: Campaign,
  patch: AssistantStatePatch
): { campaign: Campaign; applied: string[] } {
  if (patch.undoLastTurn) {
    const popped = popUndoSnapshot(campaign);
    if (popped) {
      return {
        campaign: popped.restored,
        applied: [`Rewound turn (${popped.undoneLabel})`],
      };
    }
  }

  const applied: string[] = [];
  const char: CharacterProfile = {
    ...campaign.character,
    baseAttributes: { ...campaign.character.baseAttributes },
    resources: campaign.character.resources.map((r) => ({ ...r })),
    inventory: [...campaign.character.inventory],
    abilities: [...campaign.character.abilities],
  };

  if (typeof patch.hpDelta === 'number' && patch.hpDelta !== 0) {
    char.resources = char.resources.map((r) =>
      r.key === 'hp' ? { ...r, current: Math.max(0, Math.min(r.max, r.current + patch.hpDelta!)) } : r
    );
    applied.push(`${patch.hpDelta > 0 ? '+' : ''}${patch.hpDelta} Health`);
  }

  if (typeof patch.energyDelta === 'number' && patch.energyDelta !== 0) {
    const energyIdx = char.resources.findIndex((r) => r.key !== 'hp');
    if (energyIdx >= 0) {
      const target = char.resources[energyIdx];
      char.resources[energyIdx] = {
        ...target,
        current: Math.max(0, Math.min(target.max, target.current + patch.energyDelta)),
      };
      applied.push(`${patch.energyDelta > 0 ? '+' : ''}${patch.energyDelta} ${target.label}`);
    }
  }

  if (typeof patch.xpDelta === 'number' && patch.xpDelta !== 0) {
    const nextXp = Math.max(0, char.xp + patch.xpDelta);
    const threshold = char.xpToNextLevel ?? 250;
    if (nextXp >= threshold) {
      char.level += 1;
      char.xp = nextXp - threshold;
      char.xpToNextLevel = Math.round(threshold * 1.35);
      char.levelUpChoicesPending = (char.levelUpChoicesPending ?? 0) + 1;
      applied.push(`+${patch.xpDelta} XP (Leveled up to Lv.${char.level}!)`);
    } else {
      char.xp = nextXp;
      applied.push(`${patch.xpDelta > 0 ? '+' : ''}${patch.xpDelta} XP`);
    }
  }

  if (typeof patch.levelDelta === 'number' && patch.levelDelta !== 0) {
    char.level = Math.max(1, char.level + patch.levelDelta);
    if (patch.levelDelta > 0) {
      char.levelUpChoicesPending = (char.levelUpChoicesPending ?? 0) + patch.levelDelta;
    }
    applied.push(`Level adjusted to Lv.${char.level}`);
  }

  if (typeof patch.currencyDelta === 'number' && patch.currencyDelta !== 0) {
    char.currency = Math.max(0, char.currency + patch.currencyDelta);
    applied.push(`${patch.currencyDelta > 0 ? '+' : ''}${patch.currencyDelta} ${char.currencyLabel}`);
  }

  if (patch.attributeDeltas) {
    for (const key of ATTRIBUTE_KEYS) {
      const d = patch.attributeDeltas[key];
      if (typeof d === 'number' && d !== 0) {
        char.baseAttributes[key] = Math.max(1, char.baseAttributes[key] + d);
        applied.push(`${ATTRIBUTE_LABELS[key]} ${d > 0 ? '+' : ''}${d}`);
      }
    }
  }

  if (patch.grantItem?.name) {
    const newItem: InventoryItem = {
      id: `it_gm_${Date.now()}`,
      name: patch.grantItem.name,
      category: patch.grantItem.category ?? 'Artifact',
      rarity: patch.grantItem.rarity ?? 'Rare',
      quantity: 1,
      equipped: false,
      description: patch.grantItem.description ?? 'Forged via Studio Mode.',
      effectText: patch.grantItem.effectText,
    };
    char.inventory = [newItem, ...char.inventory];
    applied.push(`Added item: ${newItem.name}`);
  }

  if (patch.grantAbility?.name) {
    const energyKey = char.resources.find((r) => r.key !== 'hp')?.key ?? 'magicules';
    const newAbility: Ability = {
      id: `ab_gm_${Date.now()}`,
      name: patch.grantAbility.name,
      classification: patch.grantAbility.classification ?? 'Studio Art',
      rarity: 'Unique',
      element: patch.grantAbility.element ?? 'Arcane',
      description: patch.grantAbility.description ?? 'Granted through Studio Mode intervention.',
      resourceType: energyKey,
      cost: patch.grantAbility.cost ?? 18,
      cooldown: patch.grantAbility.cooldown ?? 1,
      currentCooldown: 0,
      mastery: 25,
      checkBonus: 90,
      weakness: 'Requires focused intent.',
      techniques: [],
    };
    char.abilities = [newAbility, ...char.abilities];
    applied.push(`Granted ability: ${newAbility.name}`);
  }

  let nextObjective = campaign.currentObjective;
  if (patch.setObjective && patch.setObjective.trim().length > 0) {
    nextObjective = patch.setObjective.trim();
    applied.push(`Updated objective: ${nextObjective}`);
  }

  return {
    campaign: {
      ...campaign,
      character: char,
      currentObjective: nextObjective,
    },
    applied,
  };
}

const SUB_AREAS: Record<string, SubAreaInfo[]> = {
  tempest_capital: [
    { id: 'sa_tc_plaza', name: 'Central Cedar Avenue', tag: 'Market & Gate', description: 'Wide cobblestone avenue lit by blue magicule streetlamps where merchants, hobgoblins, and foreign envoys cross paths.' },
    { id: 'sa_tc_council', name: 'Federation Council Hall', tag: 'Diplomacy', description: 'Timber-vaulted audience chamber where Rimuru, Benimaru, Rigurd, and Shuna convene war councils.' },
    { id: 'sa_tc_forge', name: 'Kaijin & Kurobe’s Forge', tag: 'Crafting', description: 'Ringing hammers and magisteel embers where legendary katanas and armor are tempered.' },
    { id: 'sa_tc_springs', name: 'Tempest Open-Air Hot Springs', tag: 'Recovery', description: 'Steaming mineral baths bordered by bamboo screens—ideal for restoring stamina and quiet conversation.' },
  ],
  sealed_cave: [
    { id: 'sa_sc_sanctum', name: 'Veldora’s Crystal Sanctum', tag: 'Magicule Core', description: 'Glowing turquoise magic ore illuminates the towering barrier prison of the Storm Dragon.' },
    { id: 'sa_sc_lake', name: 'Subterranean Hipokte Pool', tag: 'Harvesting', description: 'Still mirrored water lined with rare healing herbs and dormant cavern monsters.' },
  ],
  tempest_dungeon: [
    { id: 'sa_td_gate', name: 'Labyrinth Colosseum Entrance', tag: 'Hub', description: 'Adventurers purchase resurrection bracelets and check leaderboard rankings before descending.' },
    { id: 'sa_td_f70', name: 'Guardian Sanctum Depths', tag: 'Boss Domain', description: 'High-density magicule floors patrolled by Zegion, Apito, Kumara, and Adalmann.' },
  ],
  academy: [
    { id: 'sa_ac_class', name: 'Class 3-2 Arcane Lecture Hall', tag: 'Academy', description: 'Tiered obsidian desks suspended above glowing runic channels where purebloods and misfits clash.' },
    { id: 'sa_ac_courtyard', name: 'Delsgade Floating Courtyard', tag: 'Gathering', description: 'Moonlit stone parapet overlooking Midhays where the Fan Union rehearses and rivals issue duels.' },
    { id: 'sa_ac_archive', name: 'Restricted Source Archives', tag: 'Lore & Secrets', description: 'Warded vaults containing altered historical records and fragments of pre-Wall demon history.' },
  ],
  arena: [
    { id: 'sa_ar_ring', name: 'Central Tournament Ring', tag: 'Combat', description: 'Massive circular stone arena reinforced with ancient anti-destruction barriers.' },
    { id: 'sa_ar_tunnel', name: 'Challengers’ Ready Room', tag: 'Preparation', description: 'Quiet stone corridor smelling of ozone and whetstones before the duel bell tolls.' },
  ],
  kuoh_academy: [
    { id: 'sa_ka_orc', name: 'Occult Research Clubroom', tag: 'Peerage HQ', description: 'Sun-dappled parlor inside the Old Schoolhouse furnished with crimson leather couches and tea sets.' },
    { id: 'sa_ka_roof', name: 'Old Schoolhouse Rooftop', tag: 'Lookout', description: 'Overlooks all of Kuoh Town as twilight turns crimson and supernatural barriers flicker awake.' },
    { id: 'sa_ka_council', name: 'Student Council Chamber', tag: 'Sitri Domain', description: 'Immaculate tactical hall where Sona Sitri oversees academy order and territory wards.' },
  ],
};

export function getLocationSubAreas(locationId: string, locationName: string): SubAreaInfo[] {
  if (SUB_AREAS[locationId]) return SUB_AREAS[locationId];
  return [
    {
      id: `sa_${locationId}_center`,
      name: `${locationName} — Main Plaza`,
      tag: 'Central Hub',
      description: `The bustling heart of ${locationName}, where local rumors, patrols, and visitors converge.`,
    },
    {
      id: `sa_${locationId}_outskirts`,
      name: `${locationName} — Quiet Overlook`,
      tag: 'Vantage',
      description: `A secluded vantage point bordering ${locationName}, suited for observation, meditation, or private meetings.`,
    },
  ];
}
