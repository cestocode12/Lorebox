import type { CharacterAttributes, CharacterProfile, SkillProgress } from '../types';

export const ATTRIBUTE_KEYS: Array<keyof CharacterAttributes> = [
  'strength',
  'agility',
  'endurance',
  'durability',
  'intelligence',
  'perception',
  'willpower',
  'charisma',
  'magicPower',
  'magicControl',
  'luck',
  'potential',
];

export const ATTRIBUTE_LABELS: Record<keyof CharacterAttributes, string> = {
  strength: 'Strength',
  agility: 'Agility',
  endurance: 'Endurance',
  durability: 'Durability',
  intelligence: 'Intelligence',
  perception: 'Perception',
  willpower: 'Willpower',
  charisma: 'Charisma',
  magicPower: 'Magic Power',
  magicControl: 'Magic Control',
  luck: 'Luck',
  potential: 'Potential',
};

const SKILL_RANKS: SkillProgress['rank'][] = [
  'Untrained',
  'Novice',
  'Apprentice',
  'Adept',
  'Expert',
  'Master',
  'Grandmaster',
  'Transcendent',
];

export function createBaseAttributes(defaultValue = 10): CharacterAttributes {
  return {
    strength: defaultValue,
    agility: defaultValue,
    endurance: defaultValue,
    durability: defaultValue,
    intelligence: defaultValue,
    perception: defaultValue,
    willpower: defaultValue,
    charisma: defaultValue,
    magicPower: defaultValue,
    magicControl: defaultValue,
    luck: defaultValue,
    potential: defaultValue,
  };
}

export function computeEffectiveAttributes(character: CharacterProfile): CharacterAttributes {
  const effective: CharacterAttributes = { ...character.baseAttributes };

  for (const item of character.inventory) {
    if (!item.equipped || !item.statBonuses) continue;
    for (const key of ATTRIBUTE_KEYS) {
      const delta = item.statBonuses[key];
      if (typeof delta === 'number') {
        effective[key] += delta;
      }
    }
  }

  return effective;
}

export function rankForSkillLevel(level: number): SkillProgress['rank'] {
  if (level <= 0) return 'Untrained';
  if (level <= 2) return 'Novice';
  if (level <= 4) return 'Apprentice';
  if (level <= 6) return 'Adept';
  if (level <= 8) return 'Expert';
  if (level <= 11) return 'Master';
  if (level <= 14) return 'Grandmaster';
  return 'Transcendent';
}

export function awardSkillXp(skill: SkillProgress, amount: number): SkillProgress {
  let xp = skill.xp + Math.max(0, amount);
  let level = skill.level;
  let xpToNext = Math.max(40, skill.xpToNext);

  while (xp >= xpToNext) {
    xp -= xpToNext;
    level += 1;
    xpToNext = Math.round(xpToNext * 1.25);
  }

  const rank = rankForSkillLevel(level);
  return {
    ...skill,
    level,
    xp,
    xpToNext,
    rank: SKILL_RANKS.includes(rank) ? rank : skill.rank,
  };
}
