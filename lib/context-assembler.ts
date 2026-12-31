import type { Campaign, DirectorSettings, EnginePromptStats, InputMode, ReaderSettings } from './types';
import type { RetrievedLoreResult } from './engines/lorebook-engine';
import { buildTurnPromptPackage } from './prompt-engine';

export interface AssembledTurnContext {
  systemInstruction: string;
  userPrompt: string;
  retrievedLore: RetrievedLoreResult;
  stats: EnginePromptStats;
}

export function assembleTurnContext(
  campaign: Campaign,
  playerInput: string,
  inputMode: InputMode,
  settings?: Partial<ReaderSettings>,
  directorSettings?: Partial<DirectorSettings>
): AssembledTurnContext {
  return buildTurnPromptPackage(campaign, playerInput, inputMode, settings, directorSettings);
}
