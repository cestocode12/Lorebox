import type { NpcProfile, UniverseDefinition, UniverseId } from '../types';
import { SLIME_UNIVERSE } from './slime';
import { MISFIT_UNIVERSE } from './misfit';
import { DXD_UNIVERSE } from './dxd';
import { getNpcPortraitUrl } from './character-portraits';

function hydrateUniversePortraits(universe: UniverseDefinition): UniverseDefinition {
  return {
    ...universe,
    npcs: universe.npcs.map((npc) => ({
      ...npc,
      portraitUrl: npc.portraitUrl ?? getNpcPortraitUrl(npc.id, npc.name, universe.id),
    })),
  };
}

export const UNIVERSES: Record<UniverseId, UniverseDefinition> = {
  slime: hydrateUniversePortraits(SLIME_UNIVERSE),
  misfit: hydrateUniversePortraits(MISFIT_UNIVERSE),
  dxd: hydrateUniversePortraits(DXD_UNIVERSE),
};

export const UNIVERSE_LIST: UniverseDefinition[] = [
  UNIVERSES.slime,
  UNIVERSES.misfit,
  UNIVERSES.dxd,
];

export function getUniverse(id: UniverseId): UniverseDefinition {
  return UNIVERSES[id] ?? UNIVERSES.slime;
}

export function getAllNpcs(): NpcProfile[] {
  return UNIVERSE_LIST.flatMap((u) => u.npcs);
}
