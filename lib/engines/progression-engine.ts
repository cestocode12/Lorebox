import type {
  Ability,
  CharacterAttributes,
  CharacterProfile,
  CharacterTrait,
  InventoryItem,
  SkillProgress,
  UniverseId,
} from '../types';
import { getUniverse } from '../universes';
import {
  getWizardCatalog,
  type WizardDraftState,
  type WizardOption,
  type WizardSelectionStepSpec,
} from '../character-creation-data';
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS, createBaseAttributes } from './character-engine';

export type { WizardDraftState };

export function createDefaultWizardDraft(universeId: UniverseId): WizardDraftState {
  const cat = getWizardCatalog(universeId);
  const selections: Record<string, string[]> = {};
  for (const step of cat.selectionSteps) {
    const count = Math.max(1, Math.min(step.minSelect ?? 1, step.options.length));
    selections[step.id] = step.options.slice(0, count).map((o) => o.id);
  }
  return {
    universeId,
    name: cat.randomNames[0],
    gender: 'Male',
    age: universeId === 'dxd' ? '17' : universeId === 'misfit' ? '16' : '21',
    voicePreset: 'automatic',
    selections,
    backstory: '',
    backstoryIdeas: '',
    portraitUrl: cat.defaultPortrait,
  };
}

export function randomizeWizardStepSelection(step: WizardSelectionStepSpec): string[] {
  const pool = [...step.options];
  const targetCount = Math.min(
    pool.length,
    step.maxSelect > 1 ? Math.max(step.minSelect ?? 1, Math.min(step.maxSelect, 2)) : 1
  );
  const chosen: string[] = [];
  while (chosen.length < targetCount && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    const [picked] = pool.splice(idx, 1);
    chosen.push(picked.id);
  }
  return chosen;
}

export function randomizeWizardDraft(universeId: UniverseId): WizardDraftState {
  const cat = getWizardCatalog(universeId);
  const genders: Array<WizardDraftState['gender']> = ['Male', 'Female', 'N/A'];
  const selections: Record<string, string[]> = {};
  for (const step of cat.selectionSteps) {
    selections[step.id] = randomizeWizardStepSelection(step);
  }
  const ages =
    universeId === 'dxd'
      ? ['16', '17', '18', '19']
      : universeId === 'misfit'
      ? ['15', '16', '17', '2000 (Reincarnated)']
      : ['19', '21', '26', '37 (Reincarnated)'];

  return {
    universeId,
    name: cat.randomNames[Math.floor(Math.random() * cat.randomNames.length)],
    gender: genders[Math.floor(Math.random() * genders.length)],
    age: ages[Math.floor(Math.random() * ages.length)],
    voicePreset: cat.voices[Math.floor(Math.random() * cat.voices.length)].id,
    selections,
    backstory: '',
    backstoryIdeas: '',
    portraitUrl: cat.portraits[Math.floor(Math.random() * cat.portraits.length)]?.src ?? cat.defaultPortrait,
  };
}

function optionToTrait(opt: WizardOption): CharacterTrait {
  const bonuses: Array<{ label: string; delta: number }> = [];
  if (opt.statBonuses) {
    for (const [k, v] of Object.entries(opt.statBonuses)) {
      if (typeof v === 'number' && v !== 0) {
        bonuses.push({ label: ATTRIBUTE_LABELS[k as keyof CharacterAttributes] ?? k, delta: v });
      }
    }
  }
  if (opt.hpBonus) bonuses.push({ label: 'Health', delta: opt.hpBonus });
  if (opt.energyBonus) bonuses.push({ label: 'Energy', delta: opt.energyBonus });
  return {
    id: `tr_${opt.id}`,
    name: opt.name,
    category: opt.traitCategory,
    description: opt.summary,
    bonuses,
    unlocked: true,
  };
}

function resolveStepOptions(
  step: WizardSelectionStepSpec,
  selections: Record<string, string[]>
): WizardOption[] {
  const ids = selections[step.id] ?? [];
  const matched = step.options.filter((o) => ids.includes(o.id));
  if (matched.length > 0) return matched;
  return step.options.length > 0 ? [step.options[0]] : [];
}

/**
 * Pure deterministic aggregator turning a 15-step anime-specific WizardDraftState into a complete CharacterProfile
 * with computed Health, Energy, EP/Existence, Attributes, Categorized Skills, Traits, Granted Relics, and Unlockables.
 */
export function buildCharacterFromWizard(draft: WizardDraftState): CharacterProfile {
  const universe = getUniverse(draft.universeId);
  const cat = getWizardCatalog(draft.universeId);

  const selectionsByStep = new Map<string, WizardOption[]>();
  const allSelectedOptions: WizardOption[] = [];

  for (const step of cat.selectionSteps) {
    const resolved = resolveStepOptions(step, draft.selections ?? {});
    selectionsByStep.set(step.id, resolved);
    allSelectedOptions.push(...resolved);
  }

  const getRoleOptions = (role: WizardSelectionStepSpec['role']): WizardOption[] => {
    const matchingSteps = cat.selectionSteps.filter((s) => s.role === role);
    return matchingSteps.flatMap((s) => selectionsByStep.get(s.id) ?? []);
  };

  const raceOpt = getRoleOptions('race')[0] ?? cat.selectionSteps[0].options[0];
  const originOpt = getRoleOptions('origin')[0] ?? cat.selectionSteps[1]?.options[0] ?? raceOpt;
  const factionOpt = getRoleOptions('faction')[0];
  const callingOpts = getRoleOptions('calling');
  const powerTierOpt = getRoleOptions('power_tier')[0] ?? raceOpt;
  const signatureOpt = getRoleOptions('signature_power')[0] ?? powerTierOpt;
  const gearOpts = getRoleOptions('gear');
  const systemOpts = getRoleOptions('system');

  const baseAttributes = createBaseAttributes(10);
  let maxHp = 100;
  let maxEnergy = 120;
  let ep = 1500;
  const traits: CharacterTrait[] = [];
  const skillsMap = new Map<string, SkillProgress>();
  const grantedAbilities: Ability[] = [];
  const grantedItems: InventoryItem[] = [];
  let chosenFaction: string | undefined;
  let chosenElement: string | undefined;

  // Baseline categorized skills tailored to the anime universe
  const controlSkillName =
    draft.universeId === 'slime'
      ? 'Magicule Manipulation'
      : draft.universeId === 'misfit'
      ? 'Source Formula Weave'
      : 'Demonic / Sacred Aura Control';

  const baselineSkills: Array<{ name: string; category: string; level: number }> = [
    { name: 'Combat Instinct', category: 'POWER', level: 2 },
    { name: 'Footwork & Evasion', category: 'SPEED', level: 2 },
    { name: controlSkillName, category: 'INTELLIGENCE', level: 3 },
    { name: 'Persuasion & Composure', category: 'COOPERATIVENESS', level: 2 },
    { name: 'Stamina & Resilience', category: 'ENDURANCE', level: 2 },
  ];

  for (const bs of baselineSkills) {
    skillsMap.set(bs.name, {
      id: `sk_${bs.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      name: bs.name,
      category: bs.category,
      rank: bs.level >= 4 ? 'Adept' : 'Novice',
      level: bs.level,
      xp: 45,
      xpToNext: 140,
    });
  }

  for (const opt of allSelectedOptions) {
    if (opt.statBonuses) {
      for (const key of ATTRIBUTE_KEYS) {
        const delta = opt.statBonuses[key];
        if (typeof delta === 'number') {
          baseAttributes[key] += delta;
        }
      }
    }
    if (opt.hpBonus) maxHp += opt.hpBonus;
    if (opt.energyBonus) maxEnergy += opt.energyBonus;
    if (opt.epBonus) ep += opt.epBonus;
    if (opt.setFaction) chosenFaction = opt.setFaction;
    if (opt.setElement) chosenElement = opt.setElement;
    if (opt.grantAbility && !grantedAbilities.some((a) => a.id === opt.grantAbility!.id)) {
      grantedAbilities.push({ ...opt.grantAbility });
    }
    if (opt.grantItem && !grantedItems.some((i) => i.id === opt.grantItem!.id)) {
      grantedItems.push({ ...opt.grantItem, equipped: true });
    }

    traits.push(optionToTrait(opt));

    if (opt.skillBonuses) {
      for (const sb of opt.skillBonuses) {
        const existing = skillsMap.get(sb.name);
        if (existing) {
          existing.level += sb.bonusLevel;
          existing.rank = existing.level >= 7 ? 'Master' : existing.level >= 5 ? 'Expert' : 'Adept';
        } else {
          skillsMap.set(sb.name, {
            id: `sk_${sb.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
            name: sb.name,
            category: sb.category,
            rank: sb.bonusLevel >= 4 ? 'Adept' : 'Apprentice',
            level: sb.bonusLevel,
            xp: 80,
            xpToNext: 180,
          });
        }
      }
    }
  }

  // Scale HP & Energy cleanly from Endurance / Magic Power
  maxHp += Math.max(0, (baseAttributes.endurance - 10) * 5 + (baseAttributes.durability - 10) * 4);
  maxEnergy += Math.max(0, (baseAttributes.magicPower - 10) * 6 + (baseAttributes.magicControl - 10) * 4);

  const unlockedAbilities: Ability[] = [
    ...grantedAbilities,
    ...universe.starterAbilities
      .filter((a) => !grantedAbilities.some((g) => g.name === a.name))
      .slice(0, 2)
      .map((a) => ({ ...a, checkBonus: a.checkBonus ?? 70 })),
  ];

  // Unselected options that grant abilities become learnable canon abilities
  const selectedIdsSet = new Set(allSelectedOptions.map((o) => o.id));
  const learnableAbilities: Ability[] = [];
  for (const step of cat.selectionSteps) {
    for (const opt of step.options) {
      if (
        !selectedIdsSet.has(opt.id) &&
        opt.grantAbility &&
        !learnableAbilities.some((a) => a.id === opt.grantAbility!.id)
      ) {
        learnableAbilities.push({ ...opt.grantAbility });
      }
    }
  }

  // Unselected system & calling options become unlockable traits (capped to 18 for crisp progression UI)
  const unlockableTraits: CharacterTrait[] = [];
  for (const step of cat.selectionSteps) {
    if (step.role !== 'system' && step.role !== 'calling') continue;
    for (const opt of step.options) {
      if (!selectedIdsSet.has(opt.id) && unlockableTraits.length < 18) {
        unlockableTraits.push({ ...optionToTrait(opt), unlocked: false });
      }
    }
  }

  const mergedInventory: InventoryItem[] = [
    ...grantedItems,
    ...universe.starterItems
      .filter((item) => !grantedItems.some((g) => g.name === item.name))
      .map((i) => ({ ...i })),
  ];

  const cleanName = draft.name.trim() || cat.randomNames[0];
  const parts = cleanName.split(/\s+/);
  const monogram =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : cleanName.slice(0, 2).toUpperCase();

  const energyKey =
    draft.universeId === 'slime' ? 'magicules' : draft.universeId === 'misfit' ? 'source' : 'aura';

  const resolvedFaction = chosenFaction ?? factionOpt?.name ?? universe.factions[0]?.name ?? 'Independent';
  const resolvedElement = chosenElement ?? signatureOpt.grantAbility?.element ?? 'Arcane';
  const primaryRelicName = gearOpts[0]?.grantItem?.name ?? gearOpts[0]?.name;
  const callingSummary = callingOpts.map((c) => c.name).join(' & ') || 'Adventurer';

  return {
    id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    universeId: draft.universeId,
    path: 'custom',
    name: cleanName,
    alias: callingOpts[0]?.name ?? 'Wanderer',
    title: powerTierOpt.tierBadge ? `${powerTierOpt.name} · ${raceOpt.name}` : raceOpt.name,
    pronouns: draft.gender === 'Male' ? 'he/him' : draft.gender === 'Female' ? 'she/her' : 'they/them',
    gender: draft.gender,
    voicePreset: draft.voicePreset,
    age: draft.age?.trim() || (draft.universeId === 'dxd' ? '17' : draft.universeId === 'misfit' ? '16' : '21'),
    origin: originOpt.name,
    race: raceOpt.name,
    bloodline: powerTierOpt.name,
    background: callingSummary,
    alignment: 'Neutral',
    personality: systemOpts.map((t) => t.name).slice(0, 4),
    motivation: `Master ${signatureOpt.name} and shape the fate of ${universe.shortName}.`,
    values: 'Protect chosen allies and test the limits of your soul.',
    appearance: `${raceOpt.name} bearing the unmistakable aura of ${powerTierOpt.name}${
      primaryRelicName ? ` and carrying ${primaryRelicName}` : ''
    }.`,
    clothing:
      primaryRelicName ??
      universe.starterItems.find((i) => i.category === 'Armor' || i.category === 'Accessory')?.name ??
      'Traveler’s Attire',
    voiceStyle: cat.voices.find((v) => v.id === draft.voicePreset)?.tone ?? 'Composed and observant',
    faction: resolvedFaction,
    hiddenIdentity: `Carries the latent spark of ${powerTierOpt.name} and ${signatureOpt.name}.`,
    backstory:
      draft.backstory.trim() ||
      `Forged as a ${raceOpt.name} (${powerTierOpt.name}) shaped by ${originOpt.name} and aligned with ${resolvedFaction}, ${cleanName} walked the path of ${callingSummary} until ${signatureOpt.name} awakened in the heart of ${universe.shortName}.`,
    startingObjective: universe.scenarios[0]?.startingObjective ?? 'Forge your path.',
    storyPerspective: 'Second person',
    primaryPowerName: signatureOpt.name,
    elementalAffinity: resolvedElement,
    weaknesses: [signatureOpt.grantAbility?.weakness ?? 'Sustained overuse drains energy rapidly.'],
    baseAttributes,
    resources: [
      { key: 'hp', label: 'Health', current: maxHp, max: maxHp, color: '#34d399' },
      { key: energyKey, label: universe.primaryResourceName, current: maxEnergy, max: maxEnergy, color: '#d4af37' },
      { key: 'stamina', label: universe.secondaryResourceName, current: 100, max: 100, color: '#f59e0b' },
    ],
    abilities: unlockedAbilities,
    learnableAbilities,
    skills: Array.from(skillsMap.values()),
    inventory: mergedInventory,
    traits,
    unlockableTraits,
    portraitUrl: draft.portraitUrl || cat.defaultPortrait,
    monogram,
    accentHex: universe.themeAccent,
    level: 1,
    xp: 0,
    xpToNextLevel: 250,
    levelUpChoicesPending: 1,
    existencePoints: ep,
    reputation: 15,
    conditions: ['Awakened'],
    titles: [raceOpt.name, powerTierOpt.name, resolvedFaction],
    currency: 240,
    currencyLabel: universe.currencyLabel,
    createdAt: new Date().toISOString(),
  };
}

export {
  applyAssistantStatePatch,
  applyLevelUpChoice,
  generateLevelUpChoices,
  getDefaultPortrait,
  getLocationSubAreas,
  getUniverseBackdrop,
  learnCharacterAbility,
  popUndoSnapshot,
  pushUndoSnapshot,
  unlockCharacterTrait,
  type AssistantStatePatch,
  type SubAreaInfo,
} from './campaign-progression';
