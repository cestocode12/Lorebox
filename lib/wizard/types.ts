import type {
  Ability,
  CharacterAttributes,
  InventoryItem,
  TraitCategory,
  UniverseId,
} from '../types';

export interface WizardOption {
  id: string;
  name: string;
  category: string;
  summary: string;
  tierBadge?: string;
  statBonuses?: Partial<CharacterAttributes>;
  hpBonus?: number;
  energyBonus?: number;
  epBonus?: number;
  skillBonuses?: Array<{ name: string; category: string; bonusLevel: number }>;
  traitCategory: TraitCategory;
  grantAbility?: Ability;
  grantItem?: InventoryItem;
  setFaction?: string;
  setElement?: string;
}

export type WizardStepRole =
  | 'race'
  | 'origin'
  | 'faction'
  | 'calling'
  | 'power_tier'
  | 'signature_power'
  | 'gear'
  | 'system';

export interface WizardSelectionStepSpec {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  canonTag: string;
  role: WizardStepRole;
  maxSelect: number;
  minSelect?: number;
  options: WizardOption[];
}

export interface UniverseWizardCatalog {
  universeId: UniverseId;
  systemBannerTitle: string;
  systemBannerSubtitle: string;
  powerMetricLabel: string;
  backdropImage: string;
  defaultPortrait: string;
  portraits: Array<{ id: string; label: string; src: string; subtitle: string }>;
  randomNames: string[];
  voices: Array<{ id: string; label: string; tone: string }>;
  /** Exactly 11 anime-specific canon selection steps (Steps 2 through 12 of the 15-step wizard). */
  selectionSteps: WizardSelectionStepSpec[];
}

export interface WizardDraftState {
  universeId: UniverseId;
  name: string;
  gender: 'Male' | 'Female' | 'N/A';
  age: string;
  voicePreset: string;
  /** Map of selectionStep.id -> array of selected WizardOption IDs */
  selections: Record<string, string[]>;
  backstory: string;
  backstoryIdeas: string;
  portraitUrl: string;
}

export const SHARED_PORTRAITS = [
  {
    id: 'pt_slime',
    label: 'Tempest Envoy',
    src: '/images/portrait-slime.jpg',
    subtitle: 'Magisteel mantle & Cardinal twilight',
  },
  {
    id: 'pt_misfit',
    label: 'Delsgade Sovereign',
    src: '/images/portrait-misfit.jpg',
    subtitle: 'Silver-haired arcane academy prodigy',
  },
  {
    id: 'pt_dxd',
    label: 'Crimson Wielder',
    src: '/images/portrait-dxd.jpg',
    subtitle: 'Sunset blazer & draconic flame aura',
  },
];

export const SHARED_VOICES = [
  { id: 'automatic', label: 'Automatic', tone: 'Matches your character archetype and anime canon tone.' },
  { id: 'composed', label: 'Calm & Measured', tone: 'Analytical, poised, quietly commanding.' },
  { id: 'fiery', label: 'Bold & Spirited', tone: 'Direct, passionate, fearless in confrontation.' },
  { id: 'regal', label: 'Aristocratic & Dry', tone: 'Polite cadence hiding ancient sovereign authority.' },
  { id: 'wry', label: 'Wry & Pragmatic', tone: 'Sharp wit, observant, street-smart.' },
  { id: 'mystic', label: 'Serene & Cryptic', tone: 'Measured cadence echoing ancient laws and secrets.' },
];
