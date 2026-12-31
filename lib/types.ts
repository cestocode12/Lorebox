export type UniverseId = 'slime' | 'misfit' | 'dxd';

export type NavSection =
  | 'home'
  | 'universes'
  | 'npcs'
  | 'creator'
  | 'reader'
  | 'memories'
  | 'timeline'
  | 'character'
  | 'lore'
  | 'settings';

export type GameModeId =
  | 'story'
  | 'open_world'
  | 'canon_adjacent'
  | 'alt_timeline'
  | 'sandbox'
  | 'survival'
  | 'kingdom'
  | 'custom';

export type DifficultyId =
  | 'story_focused'
  | 'easy'
  | 'balanced'
  | 'hard'
  | 'nightmare'
  | 'realistic';

export type InputMode =
  | 'act'
  | 'speak'
  | 'think'
  | 'observe'
  | 'ability'
  | 'item'
  | 'travel'
  | 'train'
  | 'wait'
  | 'direction';

export type MemoryLayer =
  | 'permanent_identity'
  | 'current_scene'
  | 'episodic'
  | 'relationship'
  | 'world'
  | 'narrative'
  | 'secret'
  | 'promise'
  | 'discovery'
  | 'battle'
  | 'summary'
  | 'player_note';

export type NpcTier = 'Protagonist' | 'Core Cast' | 'Leader' | 'Commander' | 'Supporting' | 'Rival' | 'Antagonist' | 'Ancient';

export type NpcRank = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';

export type NpcKind = 'character' | 'monster' | 'boss' | 'faction_agent';

export type EngineChangeCategory =
  | 'profile'
  | 'level'
  | 'vitals'
  | 'skill'
  | 'ability'
  | 'inventory'
  | 'story'
  | 'quest'
  | 'relationship'
  | 'world'
  | 'memory'
  | 'npc';

export interface EngineChangeEntry {
  category: EngineChangeCategory;
  label: string;
  detail?: string;
  tone?: 'gain' | 'loss' | 'shift' | 'neutral';
}

export interface EnginePromptStats {
  estimatedTokens: number;
  loreEntriesUsed: number;
  memoriesUsed: number;
  matchedNpcsCount: number;
  transcriptMessagesUsed: number;
  modelUsed?: string;
}

export type NarrationTonePreset =
  | 'light_novel'
  | 'cinematic'
  | 'tactical'
  | 'dark_fantasy'
  | 'slice_of_life'
  | 'dramatic';

export type LorebookDepth = 'lean' | 'balanced' | 'deep';

export interface AiControlPermissions {
  autoUpdateProfile: boolean;
  autoLevelAndXp: boolean;
  autoUpdateVitals: boolean;
  autoUpdateSkills: boolean;
  autoGrantAbilities: boolean;
  autoManageInventory: boolean;
  autoAdvanceStory: boolean;
  autoShiftRelationships: boolean;
  autoUpdateWorldMetrics: boolean;
}

export interface DirectorSettings {
  aiFullControl: boolean;
  permissions: AiControlPermissions;
  temperature: number;
  narrationTone: NarrationTonePreset;
  perspective: 'First person' | 'Second person' | 'Third person';
  memoryDepth: number;
  transcriptDepth: number;
  lorebookDepth: LorebookDepth;
  customSystemPrompt: string;
  showEngineReceipts: boolean;
  strictCanonMode: boolean;
  maxLevelJumpPerTurn: number;
}

export interface NpcProfile {
  id: string;
  universeId: UniverseId;
  name: string;
  alias?: string;
  title: string;
  race: string;
  faction: string;
  tier: NpcTier;
  rank?: NpcRank;
  kind?: NpcKind;
  isDynamic?: boolean;
  createdByTurn?: number;
  location: string;
  eras: string[];
  personality: string[];
  speechStyle: string;
  appearance: string;
  abilities: string[];
  goals: string;
  secrets: string;
  initialRelation: 'Ally' | 'Neutral' | 'Rival' | 'Wary' | 'Hostile' | 'Mentor';
  canonRole: string;
  powerClass: string;
  monogram: string;
  accentHex: string;
  portraitUrl?: string;
  playableCanon?: boolean;
}

export interface CanonStoryEvent {
  id: string;
  order: number;
  title: string;
  episodeRange: string;
  summary: string;
  keyNpcs: string[];
  location: string;
  divergenceTrigger: string;
}

export interface StoryArc {
  id: string;
  universeId: UniverseId;
  order: number;
  title: string;
  eraId: string;
  seasonLabel: string;
  summary: string;
  centralConflict: string;
  majorParticipants: string[];
  locations: string[];
  canonEvents: CanonStoryEvent[];
  possibleOutcomes: string[];
}

export interface HistoricalEra {
  id: string;
  title: string;
  periodLabel: string;
  description: string;
  spoilerSafeSummary: string;
  startingArcId: string;
}

export interface UniverseSpecies {
  id: string;
  name: string;
  category: string;
  description: string;
  naturalAbilities: string[];
  weaknesses: string;
  evolutionPaths: string[];
  statBonuses: Partial<CharacterAttributes>;
}

export interface UniverseFaction {
  id: string;
  name: string;
  leader: string;
  ideology: string;
  territory: string;
  alignment: string;
  militaryStrength: number; // 1-100
  influence: number; // 1-100
  allies: string[];
  enemies: string[];
  description: string;
}

export interface UniverseLocation {
  id: string;
  name: string;
  region: string;
  type: string;
  faction: string;
  danger: 'Safe' | 'Low' | 'Moderate' | 'High' | 'Extreme';
  description: string;
  connectedTo: string[];
  keyNpcs: string[];
  x: number; // 0-100 SVG coord
  y: number; // 0-100 SVG coord
  services: string[];
}

export interface StartingScenario {
  id: string;
  title: string;
  eraId: string;
  arcId: string;
  locationId: string;
  premise: string;
  openingText: string;
  presentNpcIds: string[];
  startingObjective: string;
  difficulty: DifficultyId;
  canonStatus: 'Canon Entry' | 'Canon-Adjacent' | 'Original Divergence';
}

export interface LoreEntry {
  id: string;
  category: 'Power System' | 'World Law' | 'History' | 'Geography' | 'Organization' | 'Artifact';
  title: string;
  summary: string;
  details: string;
  eraRelevance: string;
  canonConfidence: 'Canon Verified' | 'Lore Extension';
}

export interface AbilityTechnique {
  id: string;
  name: string;
  cost: number;
  cooldown: number;
  effect: string;
  requirement: string;
}

export interface Ability {
  id: string;
  name: string;
  classification: string;
  rarity: 'Common' | 'Extra' | 'Rare' | 'Unique' | 'Ultimate' | 'Ancient' | 'Longinus' | 'Custom';
  element: string;
  description: string;
  resourceType: string;
  cost: number;
  cooldown: number;
  currentCooldown: number;
  mastery: number; // 0-100
  weakness: string;
  evolutionTarget?: string;
  checkBonus?: number;
  techniques: AbilityTechnique[];
}

export type TraitCategory =
  | 'PATH'
  | 'ORIGIN'
  | 'SPECIES'
  | 'GIFT OF THE WORLD'
  | 'INNER POWER'
  | 'UNIQUE SKILL'
  | 'PERSONAL TRAITS'
  | 'MOTIVATION'
  | 'GEAR SET';

export interface CharacterTrait {
  id: string;
  name: string;
  category: TraitCategory;
  description: string;
  bonuses: Array<{ label: string; delta: number }>;
  unlocked?: boolean;
}

export interface LevelUpChoice {
  id: string;
  title: string;
  category: 'Attribute' | 'Trait' | 'Ability' | 'Resource';
  badge: string;
  description: string;
  statDelta?: Partial<CharacterAttributes>;
  resourceBonus?: { key: string; amount: number };
  grantTrait?: CharacterTrait;
  grantAbility?: Ability;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  studioMode?: boolean;
  appliedPatches?: string[];
  createdAt: string;
}

export interface UndoSnapshot {
  id: string;
  turnNumber: number;
  label: string;
  createdAt: string;
  snapshotJson: string;
}

export interface CustomWorld {
  id: string;
  name: string;
  tagline: string;
  genre: string;
  powerSystemName: string;
  description: string;
  regions: string[];
  factions: string[];
  scenarios: Array<{ title: string; premise: string; objective: string }>;
  baseUniverseId: UniverseId;
  isMod?: boolean;
  createdAt: string;
}

export interface SkillProgress {
  id: string;
  name: string;
  category: string;
  rank: 'Untrained' | 'Novice' | 'Apprentice' | 'Adept' | 'Expert' | 'Master' | 'Grandmaster' | 'Transcendent';
  level: number;
  xp: number;
  xpToNext: number;
  teacher?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Weapon' | 'Armor' | 'Accessory' | 'Artifact' | 'Consumable' | 'Material' | 'Book' | 'Quest Item';
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Genesis';
  quantity: number;
  equipped: boolean;
  description: string;
  statBonuses?: Partial<CharacterAttributes>;
  effectText?: string;
  unique?: boolean;
}

export interface CharacterAttributes {
  strength: number;
  agility: number;
  endurance: number;
  durability: number;
  intelligence: number;
  perception: number;
  willpower: number;
  charisma: number;
  magicPower: number;
  magicControl: number;
  luck: number;
  potential: number;
}

export interface CharacterResource {
  key: string;
  label: string;
  current: number;
  max: number;
  color: string;
}

export interface CharacterProfile {
  id: string;
  universeId: UniverseId;
  path: 'canon' | 'custom' | 'ai' | 'random';
  canonNpcId?: string;
  name: string;
  alias: string;
  title: string;
  pronouns: string;
  age: string;
  origin: string;
  race: string;
  bloodline: string;
  background: string;
  alignment: string;
  personality: string[];
  motivation: string;
  values: string;
  appearance: string;
  clothing: string;
  voiceStyle: string;
  faction: string;
  hiddenIdentity: string;
  backstory: string;
  startingObjective: string;
  storyPerspective: 'First person' | 'Second person' | 'Third person';
  primaryPowerName: string;
  elementalAffinity: string;
  weaknesses: string[];
  baseAttributes: CharacterAttributes;
  resources: CharacterResource[];
  abilities: Ability[];
  learnableAbilities?: Ability[];
  skills: SkillProgress[];
  inventory: InventoryItem[];
  traits?: CharacterTrait[];
  unlockableTraits?: CharacterTrait[];
  portraitUrl?: string;
  gender?: 'Male' | 'Female' | 'N/A';
  voicePreset?: string;
  monogram: string;
  accentHex: string;
  level: number;
  xp: number;
  xpToNextLevel?: number;
  levelUpChoicesPending?: number;
  existencePoints?: number;
  reputation: number;
  conditions: string[];
  titles: string[];
  currency: number;
  currencyLabel: string;
  createdAt: string;
}

export interface RelationshipState {
  npcId: string;
  npcName: string;
  category:
    | 'Stranger'
    | 'Acquaintance'
    | 'Friend'
    | 'Close friend'
    | 'Rival'
    | 'Enemy'
    | 'Mentor'
    | 'Student'
    | 'Ally'
    | 'Subordinate'
    | 'Leader'
    | 'Trusted companion';
  trust: number; // -100 to 100
  respect: number;
  loyalty: number;
  fear: number;
  suspicion: number;
  familiarity: number;
  notes: string;
  lastInteraction: string;
  knownFacts: string[]; // NPC knowledge boundary!
}

export interface MemoryRecord {
  id: string;
  campaignId: string;
  branchId: string;
  layer: MemoryLayer;
  title: string;
  summary: string;
  storyDate: string;
  chapter: number;
  location: string;
  participants: string[];
  importance: number; // 1-10
  emotionalWeight: number; // 1-10
  pinned: boolean;
  invalidated: boolean;
  visibility: 'public' | 'player' | 'npc_secret';
  sourceMessageId?: string;
  unresolved?: boolean;
  createdAt: string;
}

export interface QuestItem {
  id: string;
  title: string;
  type: 'Main Canon' | 'Side' | 'Faction' | 'Personal' | 'Hidden' | 'Evolution' | 'Investigation';
  status: 'Active' | 'Completed' | 'Failed' | 'Abandoned';
  issuer: string;
  description: string;
  objectives: Array<{ id: string; text: string; done: boolean }>;
  reward: string;
  arcId?: string;
}

export interface DialogueLine {
  speaker: string;
  npcId?: string;
  text: string;
  tone?: string;
  npcDecision?: string;
}

export interface StoryMessage {
  id: string;
  turnNumber: number;
  chapter: number;
  role: 'player' | 'narrator' | 'system';
  inputMode?: InputMode;
  text: string;
  dialogue?: DialogueLine[];
  suggestedActions?: string[];
  events?: string[];
  statChanges?: string[];
  engineChanges?: EngineChangeEntry[];
  latencyMs?: number;
  promptStats?: EnginePromptStats;
  storyDate: string;
  location: string;
  bookmarked?: boolean;
  pinned?: boolean;
  modelUsed?: string;
  triggeredLore?: Array<{ id: string; title: string; category: string }>;
  createdAt: string;
}

export interface WorldClock {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  eraLabel: string;
}

export interface CanonDivergence {
  id: string;
  storyDate: string;
  arcId: string;
  canonEventTitle: string;
  changeDescription: string;
  severity: 'Minor' | 'Major' | 'World-Shifting';
  affectedNpcs: string[];
}

export interface CampaignBranch {
  id: string;
  name: string;
  parentBranchId: string | null;
  forkMessageId: string | null;
  createdAt: string;
  description: string;
}

export interface Checkpoint {
  id: string;
  name: string;
  branchId: string;
  storyDate: string;
  chapter: number;
  location: string;
  messageCount: number;
  createdAt: string;
  note: string;
  snapshotJson: string; // serialized state for guaranteed exact restoration
}

export interface UniverseSpecialState {
  // Slime: Nation Building
  settlementName?: string;
  population?: number;
  food?: number;
  defense?: number;
  stability?: number;
  magicResearch?: number;
  namedFollowers?: string[];
  // Misfit: Academy Tracker
  academyClass?: string;
  studentRank?: string;
  sourceStability?: number;
  academicPoints?: number;
  investigations?: string[];
  // DxD: Peerage & Rating Games
  peerageName?: string;
  peerageRank?: string;
  evilPiecesUsed?: Record<string, string[]>;
  ratingWins?: number;
  ratingLosses?: number;
  sacredGearSync?: number;
}

export interface Campaign {
  id: string;
  title: string;
  universeId: UniverseId;
  mode: GameModeId;
  difficulty: DifficultyId;
  eraId: string;
  activeArcId: string;
  completedCanonEventIds: string[];
  activeBranchId: string;
  branches: CampaignBranch[];
  checkpoints: Checkpoint[];
  character: CharacterProfile;
  currentLocationId: string;
  currentSceneTitle: string;
  currentObjective: string;
  presentNpcIds: string[];
  dynamicNpcs?: NpcProfile[];
  npcRankOverrides?: Record<string, NpcRank>;
  chapter: number;
  turnCount: number;
  clock: WorldClock;
  messages: StoryMessage[];
  memories: MemoryRecord[];
  relationships: RelationshipState[];
  quests: QuestItem[];
  divergences: CanonDivergence[];
  specialState: UniverseSpecialState;
  companionIds?: string[];
  narrationMode?: 'immersive' | 'cinematic' | 'tactical' | 'light_novel';
  currentSubArea?: string;
  visitedLocationIds?: string[];
  assistantMessages?: AssistantMessage[];
  studioMode?: boolean;
  undoStack?: UndoSnapshot[];
  customScenarioPremise?: string;
  lastPlayedAt: string;
  createdAt: string;
}

export interface ReaderSettings {
  fontFamily: 'lora' | 'sans' | 'mono';
  fontSize: number; // 14-22
  lineHeight: number; // 1.4-2.1
  readingWidth: 'narrow' | 'balanced' | 'wide';
  responseLength: 'quick' | 'standard' | 'detailed' | 'cinematic';
  reducedMotion: boolean;
  reducedTransparency: boolean;
  showMechanics: boolean;
  spoilerFilter: 'strict' | 'balanced' | 'all';
  preferredModel: 'z-ai/glm-5.3:free' | 'google/gemma-4-26b-a4b-it:free' | 'gemini-helium' | 'gemini-3.5-flash-lite';
  distractionFree: boolean;
}

export interface UniverseDefinition {
  id: UniverseId;
  name: string;
  shortName: string;
  tagline: string;
  genre: string;
  description: string;
  powerSystemName: string;
  primaryResourceName: string;
  secondaryResourceName: string;
  currencyLabel: string;
  calendarLabel: string;
  themeAccent: string;
  themeAccent2: string;
  themeGold: string;
  eras: HistoricalEra[];
  arcs: StoryArc[];
  species: UniverseSpecies[];
  factions: UniverseFaction[];
  locations: UniverseLocation[];
  scenarios: StartingScenario[];
  npcs: NpcProfile[];
  lore: LoreEntry[];
  starterAbilities: Ability[];
  starterItems: InventoryItem[];
  starterSkills: string[];
}
