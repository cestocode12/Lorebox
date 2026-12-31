import type { Ability, CharacterProfile } from '../types';

export interface AbilityResolution {
  allowed: boolean;
  reason?: string;
  updatedCharacter: CharacterProfile;
  usedAbility?: Ability;
}

export function applyResourceDelta(
  character: CharacterProfile,
  resourceKey: string,
  delta: number
): CharacterProfile {
  return {
    ...character,
    resources: character.resources.map((res) => {
      if (res.key !== resourceKey) return res;
      const next = Math.max(0, Math.min(res.max, Math.round(res.current + delta)));
      return { ...res, current: next };
    }),
  };
}

export function resolveAbilityUse(character: CharacterProfile, abilityId: string): AbilityResolution {
  const ability = character.abilities.find((a) => a.id === abilityId);
  if (!ability) {
    return { allowed: false, reason: 'Ability not found.', updatedCharacter: character };
  }

  if (ability.currentCooldown > 0) {
    return {
      allowed: false,
      reason: `${ability.name} is still on cooldown (${ability.currentCooldown} turns left).`,
      updatedCharacter: character,
    };
  }

  const matchedRes =
    character.resources.find((r) => r.key.toLowerCase() === ability.resourceType.toLowerCase()) ??
    character.resources.find((r) => r.key !== 'hp') ??
    character.resources[0];

  if (matchedRes && ability.cost > 0 && matchedRes.current < ability.cost) {
    return {
      allowed: false,
      reason: `Insufficient ${matchedRes.label} (${matchedRes.current}/${ability.cost} required).`,
      updatedCharacter: character,
    };
  }

  const afterSpend = matchedRes
    ? applyResourceDelta(character, matchedRes.key, -ability.cost)
    : character;

  const updatedCharacter: CharacterProfile = {
    ...afterSpend,
    abilities: afterSpend.abilities.map((a) =>
      a.id === ability.id
        ? {
            ...a,
            currentCooldown: a.cooldown,
            mastery: Math.min(100, a.mastery + 3),
          }
        : a
    ),
  };

  return {
    allowed: true,
    updatedCharacter,
    usedAbility: ability,
  };
}

export function tickCooldownsAndRegen(
  character: CharacterProfile,
  regenRatio = 0.08
): CharacterProfile {
  return {
    ...character,
    resources: character.resources.map((res) => {
      if (res.key === 'hp') return res;
      const gain = Math.max(1, Math.round(res.max * regenRatio));
      return { ...res, current: Math.min(res.max, res.current + gain) };
    }),
    abilities: character.abilities.map((a) => ({
      ...a,
      currentCooldown: Math.max(0, a.currentCooldown - 1),
    })),
  };
}
