'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CloudUpload, LogIn, LogOut, RotateCcw, X } from 'lucide-react';
import type {
  AiControlPermissions,
  Campaign,
  DirectorSettings,
  NarrationTonePreset,
  ReaderSettings,
} from '@/lib/types';
import { DEFAULT_DIRECTOR_SETTINGS } from '@/lib/engines/ai-director-engine';
import { buildTurnPromptPackage } from '@/lib/prompt-engine';
import { cn } from '@/lib/utils';

type SettingsTab = 'director' | 'prompt' | 'reading' | 'vault';

interface SettingsDrawerProps {
  campaign: Campaign | null;
  settings: ReaderSettings;
  directorSettings: DirectorSettings;
  user: { displayName?: string | null; email?: string | null } | null;
  authBusy: boolean;
  authError: string | null;
  isSyncingVault: boolean;
  onClose: () => void;
  onChangeSettings: (updater: (prev: ReaderSettings) => ReaderSettings) => void;
  onChangeDirector: (updater: (prev: DirectorSettings) => DirectorSettings) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncVault: () => void;
}

const PERMISSION_ITEMS: Array<{ key: keyof AiControlPermissions; label: string; desc: string }> = [
  { key: 'dynamicNpcsAndRanks', label: 'Create NPCs & F–SS Ranks', desc: 'Spawn monsters, bosses, and story-original characters on the fly.' },
  { key: 'playerProfile', label: 'Player Profile & Titles', desc: 'Update titles, faction, race evolutions, alignment, and conditions.' },
  { key: 'levelAndStats', label: 'Level, XP & Attributes', desc: 'Award XP, levels, EP, reputation, and attribute gains.' },
  { key: 'vitals', label: 'Health & Energy Vitals', desc: 'Apply combat damage, recovery, and resource costs.' },
  { key: 'skillsAndAbilities', label: 'Skills & Abilities', desc: 'Grant skills, drill XP, unlock abilities, and grow mastery.' },
  { key: 'inventoryAndCurrency', label: 'Inventory & Currency', desc: 'Add loot, remove consumed items, and adjust gold/currency.' },
  { key: 'questsAndStory', label: 'Quests, Scene & Chapters', desc: 'Open/complete quests, move locations, and advance chapters.' },
  { key: 'relationships', label: 'NPC Bonds & Memories', desc: 'Adjust trust, respect, loyalty, suspicion, and memory logs.' },
  { key: 'worldAndSpecialState', label: 'World Metrics', desc: 'Update nation, academy, or peerage stats automatically.' },
];

const TONE_OPTIONS: Array<{ id: NarrationTonePreset; label: string }> = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'light_novel_wit', label: 'Witty' },
  { id: 'dark_gritty', label: 'Dark' },
  { id: 'heroic_shonen', label: 'Heroic' },
  { id: 'political_intrigue', label: 'Intrigue' },
  { id: 'slice_of_life', label: 'Calm' },
];

export function SettingsDrawer({
  campaign,
  settings,
  directorSettings,
  user,
  authBusy,
  authError,
  isSyncingVault,
  onClose,
  onChangeSettings,
  onChangeDirector,
  onSignIn,
  onSignOut,
  onSyncVault,
}: SettingsDrawerProps) {
  const [tab, setTab] = useState<SettingsTab>('director');
  const [previewOpen, setPreviewOpen] = useState(false);

  const promptPreview = useMemo(() => {
    if (!campaign) return null;
    return buildTurnPromptPackage(
      campaign,
      'Sample preview of the next open-world turn.',
      'act',
      settings,
      directorSettings
    );
  }, [campaign, settings, directorSettings]);

  const togglePermission = (key: keyof AiControlPermissions) => {
    onChangeDirector((prev) => ({
      ...prev,
      permissions: { ...prev.permissions, [key]: !prev.permissions[key] },
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="LoreBox Settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className="flex h-full w-full max-w-md flex-col border-l border-[#d4af37]/20 bg-[#08080b] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#d4af37]/14 px-5 py-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#f7f4ec]">Settings</h2>
            <p className="text-xs text-[#a39e93]">AI Director, Prompt Engine, Reading &amp; Sync</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4af37]/20 bg-white/[0.03] text-[#d4af37] hover:border-[#d4af37]/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Tabs */}
        <div className="grid grid-cols-4 border-b border-white/[0.08] bg-[#0b0b10] px-2 pt-2">
          {(
            [
              { id: 'director', label: 'AI Director' },
              { id: 'prompt', label: 'Prompt' },
              { id: 'reading', label: 'Reading' },
              { id: 'vault', label: 'Vault' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'relative whitespace-nowrap pb-2.5 pt-1.5 text-xs font-semibold transition-colors',
                tab === t.id ? 'text-[#f2d77e]' : 'text-[#8e887a] hover:text-[#f7f4ec]'
              )}
            >
              {t.label}
              {tab === t.id && (
                <motion.span
                  layoutId="settings-tab-line"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#d4af37]"
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {tab === 'director' && (
            <>
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                  Model &amp; Creativity
                </div>
                <select
                  value={settings.preferredModel}
                  onChange={(e) =>
                    onChangeSettings((p) => ({
                      ...p,
                      preferredModel: e.target.value as ReaderSettings['preferredModel'],
                    }))
                  }
                  aria-label="Preferred AI model"
                  className="h-10 w-full rounded-xl border border-white/12 bg-[#121218] px-3 text-xs font-medium text-[#f7f4ec] focus:border-[#d4af37] focus:outline-none"
                >
                  <option value="z-ai/glm-5.3:free">GLM 5.3 Free (OpenRouter Primary)</option>
                  <option value="google/gemma-4-26b-a4b-it:free">Gemma 4 26B Free (Fallback)</option>
                </select>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-[#cfc9bc]">Temperature</span>
                  <span className="font-semibold text-[#f2d77e] lb-tabular">
                    {directorSettings.temperature.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={1.15}
                  step={0.05}
                  value={directorSettings.temperature}
                  onChange={(e) =>
                    onChangeDirector((p) => ({ ...p, temperature: parseFloat(e.target.value) }))
                  }
                  aria-label="AI temperature"
                  className="w-full accent-[#d4af37]"
                />

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-[#cfc9bc]">Max level jump per turn</span>
                  <span className="font-semibold text-[#f2d77e] lb-tabular">
                    ±{directorSettings.maxLevelJumpPerTurn}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={directorSettings.maxLevelJumpPerTurn}
                  onChange={(e) =>
                    onChangeDirector((p) => ({
                      ...p,
                      maxLevelJumpPerTurn: parseInt(e.target.value, 10),
                    }))
                  }
                  aria-label="Max level jump per turn"
                  className="w-full accent-[#d4af37]"
                />
              </div>

              <div className="space-y-2 border-t border-white/[0.08] pt-4">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                    AI Autonomous Control
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeDirector(() => DEFAULT_DIRECTOR_SETTINGS)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#9c9689] hover:text-[#f2d77e]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>

                <div className="divide-y divide-white/[0.06]">
                  {PERMISSION_ITEMS.map((item) => {
                    const enabled = directorSettings.permissions[item.key];
                    return (
                      <div key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#f7f4ec]">{item.label}</div>
                          <div className="text-[11px] text-[#8e887a]">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          aria-label={item.label}
                          onClick={() => togglePermission(item.key)}
                          className={cn(
                            'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                            enabled ? 'bg-[#d4af37]' : 'bg-white/15'
                          )}
                        >
                          <span
                            className={cn(
                              'absolute top-0.5 h-5 w-5 rounded-full bg-[#08080b] transition-transform',
                              enabled ? 'left-[22px]' : 'left-0.5'
                            )}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs">
                <div>
                  <div className="font-semibold text-[#f7f4ec]">Show Engine Receipts</div>
                  <div className="text-[11px] text-[#8e887a]">Collapsible log of changes on each turn.</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={directorSettings.showEngineReceipts}
                  aria-label="Show engine receipts"
                  onClick={() =>
                    onChangeDirector((p) => ({ ...p, showEngineReceipts: !p.showEngineReceipts }))
                  }
                  className={cn(
                    'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                    directorSettings.showEngineReceipts ? 'bg-[#d4af37]' : 'bg-white/15'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 h-5 w-5 rounded-full bg-[#08080b] transition-transform',
                      directorSettings.showEngineReceipts ? 'left-[22px]' : 'left-0.5'
                    )}
                  />
                </button>
              </div>
            </>
          )}

          {tab === 'prompt' && (
            <>
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                  Tone &amp; Narrative Voice
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {TONE_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangeDirector((p) => ({ ...p, tonePreset: t.id }))}
                      className={cn(
                        'rounded-xl border py-2 text-xs font-semibold transition-colors',
                        directorSettings.tonePreset === t.id
                          ? 'border-[#d4af37] bg-[#1a160c] text-[#f2d77e]'
                          : 'border-white/10 bg-[#121218] text-[#a39e93] hover:text-[#f7f4ec]'
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                  Perspective &amp; Length
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['First person', 'Second person', 'Third person'] as const).map((persp) => (
                    <button
                      key={persp}
                      type="button"
                      onClick={() => onChangeDirector((p) => ({ ...p, perspective: persp }))}
                      className={cn(
                        'rounded-xl border py-2 text-[11px] font-semibold transition-colors',
                        directorSettings.perspective === persp
                          ? 'border-[#d4af37] bg-[#1a160c] text-[#f2d77e]'
                          : 'border-white/10 bg-[#121218] text-[#a39e93]'
                      )}
                    >
                      {persp.replace(' person', '')}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(['quick', 'standard', 'detailed'] as const).map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => onChangeSettings((p) => ({ ...p, responseLength: len }))}
                      className={cn(
                        'rounded-xl border py-2 text-xs font-semibold capitalize transition-colors',
                        settings.responseLength === len
                          ? 'border-[#d4af37] bg-[#1a160c] text-[#f2d77e]'
                          : 'border-white/10 bg-[#121218] text-[#a39e93]'
                      )}
                    >
                      {len}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                  Context Depth
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#cfc9bc]">Memory records</span>
                  <span className="font-semibold text-[#f2d77e] lb-tabular">{directorSettings.memoryDepth}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={16}
                  value={directorSettings.memoryDepth}
                  onChange={(e) =>
                    onChangeDirector((p) => ({ ...p, memoryDepth: parseInt(e.target.value, 10) }))
                  }
                  aria-label="Memory record depth"
                  className="w-full accent-[#d4af37]"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#cfc9bc]">Recent transcript turns</span>
                  <span className="font-semibold text-[#f2d77e] lb-tabular">{directorSettings.transcriptDepth}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={14}
                  value={directorSettings.transcriptDepth}
                  onChange={(e) =>
                    onChangeDirector((p) => ({ ...p, transcriptDepth: parseInt(e.target.value, 10) }))
                  }
                  aria-label="Transcript depth"
                  className="w-full accent-[#d4af37]"
                />
              </div>

              <div className="space-y-2 border-t border-white/[0.08] pt-4">
                <label htmlFor="custom-gm-prompt" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                  Custom GM Instructions
                </label>
                <textarea
                  id="custom-gm-prompt"
                  rows={3}
                  value={directorSettings.customSystemPrompt}
                  onChange={(e) =>
                    onChangeDirector((p) => ({ ...p, customSystemPrompt: e.target.value }))
                  }
                  placeholder="Optional rules, pacing preferences, or world twists..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-[#121218] p-3 text-xs leading-relaxed text-[#f7f4ec] placeholder:text-[#787368] focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              {promptPreview && (
                <div className="space-y-2 border-t border-white/[0.08] pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#cfc9bc] lb-tabular">
                      ~{promptPreview.stats.estimatedTokens} tokens · {promptPreview.stats.loreEntriesCount} lore · {promptPreview.stats.presentNpcsCount} cast
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen((v) => !v)}
                      className="font-semibold text-[#f2d77e] hover:underline"
                    >
                      {previewOpen ? 'Hide' : 'Preview'}
                    </button>
                  </div>
                  {previewOpen && (
                    <pre className="max-h-48 overflow-auto rounded-xl border border-white/10 bg-[#0d0d13] p-3 text-[10px] leading-relaxed text-[#b7b0a0] whitespace-pre-wrap">
                      {promptPreview.systemInstruction}
                    </pre>
                  )}
                </div>
              )}
            </>
          )}

          {tab === 'reading' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#cfc9bc]">Font size</span>
                  <span className="font-semibold text-[#f2d77e] lb-tabular">{settings.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={21}
                  value={settings.fontSize}
                  onChange={(e) =>
                    onChangeSettings((p) => ({ ...p, fontSize: parseInt(e.target.value, 10) }))
                  }
                  aria-label="Reader font size"
                  className="w-full accent-[#d4af37]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#cfc9bc]">Line spacing</span>
                  <span className="font-semibold text-[#f2d77e] lb-tabular">{settings.lineHeight.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={1.45}
                  max={2.05}
                  step={0.05}
                  value={settings.lineHeight}
                  onChange={(e) =>
                    onChangeSettings((p) => ({ ...p, lineHeight: parseFloat(e.target.value) }))
                  }
                  aria-label="Reader line spacing"
                  className="w-full accent-[#d4af37]"
                />
              </div>

              <div className="space-y-2">
                <div className="text-xs text-[#cfc9bc]">Typeface</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['lora', 'sans', 'mono'] as const).map((ff) => (
                    <button
                      key={ff}
                      type="button"
                      onClick={() => onChangeSettings((p) => ({ ...p, fontFamily: ff }))}
                      className={cn(
                        'rounded-xl border py-2 text-xs font-semibold capitalize',
                        settings.fontFamily === ff
                          ? 'border-[#d4af37] bg-[#1a160c] text-[#f2d77e]'
                          : 'border-white/10 bg-[#121218] text-[#a39e93]'
                      )}
                    >
                      {ff === 'lora' ? 'Serif' : ff}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'vault' && (
            <div className="space-y-3 rounded-2xl border border-[#d4af37]/20 bg-[#11100c] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                Cloud Vault · Firebase Sync
              </div>
              {user ? (
                <div className="space-y-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#f7f4ec]">
                      {user.displayName || 'LoreBox Chronicler'}
                    </div>
                    {user.email && <div className="truncate text-xs text-[#a39e93]">{user.email}</div>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onSyncVault}
                      disabled={isSyncingVault}
                      className="lb-gold-btn inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs disabled:opacity-50"
                    >
                      <CloudUpload className="h-3.5 w-3.5" />
                      {isSyncingVault ? 'Syncing...' : 'Sync Local Saves'}
                    </button>
                    <button
                      type="button"
                      onClick={onSignOut}
                      disabled={authBusy}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-xs font-semibold text-[#f7f4ec] hover:border-[#d4af37]/45 hover:text-[#f2d77e] disabled:opacity-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[#a39e93]">
                    Sign in with Google to save your chronicles, forged worlds, and preferences to Firebase across devices.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={authBusy}
                    className="lb-gold-btn inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs disabled:opacity-50"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {authBusy ? 'Connecting Google...' : 'Sign in with Google'}
                  </button>
                </div>
              )}
              {authError && (
                <p className="text-xs text-[#f59e0b]" role="alert">
                  {authError}
                </p>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
