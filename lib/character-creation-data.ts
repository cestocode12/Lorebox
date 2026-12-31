import type { UniverseId } from './types';
import { SLIME_WIZARD_CATALOG } from './wizard/slime-wizard';
import { MISFIT_WIZARD_CATALOG } from './wizard/misfit-wizard';
import { DXD_WIZARD_CATALOG } from './wizard/dxd-wizard';
import type { UniverseWizardCatalog } from './wizard/types';

export type {
  UniverseWizardCatalog,
  WizardDraftState,
  WizardOption,
  WizardSelectionStepSpec,
  WizardStepRole,
} from './wizard/types';

export const WIZARD_CATALOGS: Record<UniverseId, UniverseWizardCatalog> = {
  slime: SLIME_WIZARD_CATALOG,
  misfit: MISFIT_WIZARD_CATALOG,
  dxd: DXD_WIZARD_CATALOG,
};

export function getWizardCatalog(universeId: UniverseId): UniverseWizardCatalog {
  return WIZARD_CATALOGS[universeId];
}
