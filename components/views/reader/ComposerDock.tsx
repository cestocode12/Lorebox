'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  ChevronRight,
  Package,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Terminal,
  Zap,
} from 'lucide-react';
import type { Ability, Campaign, InputMode, InventoryItem } from '@/lib/types';
import { getSlashSuggestions } from '@/lib/engines/slash-commands';
import { cn } from '@/lib/utils';

interface ComposerDockProps {
  campaign: Campaign;
  inputText: string;
  inputMode: InputMode;
  isGenerating: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onInputChange: (val: string) => void;
  onModeChange: (mode: InputMode) => void;
  onSubmit: () => void;
  onSendQuick: (text: string, mode: InputMode) => void;
  onUseAbility: (ability: Ability) => void;
  onUseItem: (item: InventoryItem) => void;
  onOpenSettings: () => void;
}

const INPUT_MODES: Array<{ id: InputMode; label: string; hint: string }> = [
  { id: 'act', label: 'Act', hint: 'What do you do?' },
  { id: 'speak', label: 'Speak', hint: 'Say something to those here...' },
  { id: 'think', label: 'Think', hint: 'Private inner thought (unheard)...' },
  { id: 'observe', label: 'Observe', hint: 'Inspect motives, aura, or surroundings...' },
  { id: 'travel', label: 'Travel', hint: 'Where do you head next?' },
  { id: 'direction', label: 'Direct', hint: 'Guide the scene or world event...' },
];

export function ComposerDock({
  campaign,
  inputText,
  inputMode,
  isGenerating,
  textareaRef,
  onInputChange,
  onModeChange,
  onSubmit,
  onSendQuick,
  onUseAbility,
  onUseItem,
  onOpenSettings,
}: ComposerDockProps) {
  const [quickTray, setQuickTray] = useState<'none' | 'abilities' | 'skills' | 'items'>('none');
  const [modeMenuOpen, setModeMenuOpen] = useState(false);

  const slashSuggestions = useMemo(() => getSlashSuggestions(inputText), [inputText]);
  const consumables = campaign.character.inventory.filter((i) => i.category === 'Consumable');
  const activeMode = INPUT_MODES.find((m) => m.id === inputMode) ?? INPUT_MODES[0];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onInputChange(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-2">
      {/* Clean Voyage-Style Quick Tray Pills Row: Abilities · Skills · Items + Continue */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setQuickTray((t) => (t === 'abilities' ? 'none' : 'abilities'))}
            aria-expanded={quickTray === 'abilities'}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors',
              quickTray === 'abilities'
                ? 'border-[#d4af37]/70 bg-[#1a160c] text-[#f2d77e]'
                : 'border-white/10 bg-[#101016]/85 text-[#cfc9bc] hover:border-[#d4af37]/40 hover:text-[#f2d77e]'
            )}
          >
            <Zap className="h-3 w-3 text-[#d4af37]" />
            <span>Abilities</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickTray((t) => (t === 'skills' ? 'none' : 'skills'))}
            aria-expanded={quickTray === 'skills'}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors',
              quickTray === 'skills'
                ? 'border-[#d4af37]/70 bg-[#1a160c] text-[#f2d77e]'
                : 'border-white/10 bg-[#101016]/85 text-[#cfc9bc] hover:border-[#d4af37]/40 hover:text-[#f2d77e]'
            )}
          >
            <Swords className="h-3 w-3 text-[#d4af37]" />
            <span>Skills</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickTray((t) => (t === 'items' ? 'none' : 'items'))}
            aria-expanded={quickTray === 'items'}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors',
              quickTray === 'items'
                ? 'border-[#d4af37]/70 bg-[#1a160c] text-[#f2d77e]'
                : 'border-white/10 bg-[#101016]/85 text-[#cfc9bc] hover:border-[#d4af37]/40 hover:text-[#f2d77e]'
            )}
          >
            <Package className="h-3 w-3 text-[#d4af37]" />
            <span>Items</span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => onSendQuick('Continue the scene naturally — let the present characters act on their own motives.', 'act')}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-white/10 bg-[#101016]/85 px-2.5 text-xs font-medium text-[#b7b0a0] whitespace-nowrap transition-colors hover:border-[#d4af37]/45 hover:text-[#f2d77e] disabled:opacity-40"
          >
            <Sparkles className="h-3 w-3 text-[#d4af37]" />
            <span className="hidden sm:inline">Continue</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open AI Director settings"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#101016]/85 text-[#b7b0a0] transition-colors hover:border-[#d4af37]/45 hover:text-[#f2d77e]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Expandable Tray Drawer (Abilities / Skills / Items) */}
      <AnimatePresence initial={false}>
        {quickTray !== 'none' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.14 }}
            className="overflow-hidden rounded-2xl border border-[#d4af37]/20 bg-[#0b0b10]/95 p-2.5 backdrop-blur-xl"
          >
            <div className="flex flex-wrap gap-1.5">
              {quickTray === 'abilities' &&
                campaign.character.abilities.map((ab) => (
                  <button
                    key={ab.id}
                    type="button"
                    disabled={ab.currentCooldown > 0 || isGenerating}
                    onClick={() => {
                      onUseAbility(ab);
                      setQuickTray('none');
                    }}
                    className="rounded-xl border border-[#d4af37]/25 bg-[#17140d] px-3 py-1.5 text-left text-xs font-medium text-[#f2d77e] transition-colors hover:border-[#f2d77e] disabled:opacity-40"
                  >
                    {ab.name}{' '}
                    <span className="text-[#9c9689] lb-tabular">
                      · {ab.currentCooldown > 0 ? `CD ${ab.currentCooldown}` : `${ab.cost} ${ab.resourceType}`}
                    </span>
                  </button>
                ))}

              {quickTray === 'skills' &&
                campaign.character.skills.map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => {
                      onSendQuick(`I put my ${sk.name} (Lv.${sk.level} ${sk.rank}) to practical use right now.`, 'act');
                      setQuickTray('none');
                    }}
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-left text-xs font-medium text-[#e6e0d4] transition-colors hover:border-[#d4af37]/50 hover:text-[#f2d77e] disabled:opacity-40"
                  >
                    {sk.name}{' '}
                    <span className="text-[#9c9689] lb-tabular">
                      · Lv.{sk.level} {sk.rank}
                    </span>
                  </button>
                ))}

              {quickTray === 'items' &&
                (consumables.length > 0 ? (
                  consumables.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => {
                        onUseItem(it);
                        setQuickTray('none');
                      }}
                      className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
                    >
                      {it.name} <span className="lb-tabular">×{it.quantity}</span>
                    </button>
                  ))
                ) : (
                  <span className="px-2 py-1 text-xs text-[#8e887a]">No consumables carried right now.</span>
                ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slash Command Autocomplete */}
      <AnimatePresence initial={false}>
        {slashSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            className="overflow-hidden rounded-2xl border border-[#d4af37]/25 bg-[#0b0b10]/96 p-1.5 shadow-2xl backdrop-blur-xl"
          >
            {slashSuggestions.map((item) => (
              <button
                key={item.command}
                type="button"
                onClick={() => {
                  onInputChange(`${item.command} `);
                  requestAnimationFrame(() => textareaRef.current?.focus());
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-[#d4af37]/12"
              >
                <span className="inline-flex items-center gap-2 font-mono font-semibold text-[#f2d77e]">
                  <Terminal className="h-3 w-3 text-[#d4af37]" />
                  {item.usage}
                </span>
                <span className="truncate text-[#9c9689]">{item.description}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Voyage-Style Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="relative rounded-2xl border border-[#d4af37]/22 bg-[#0d0d13]/92 px-3 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.72)] backdrop-blur-2xl transition-colors focus-within:border-[#f2d77e]/60"
      >
        {/* Popover Mode Picker */}
        <AnimatePresence>
          {modeMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.14 }}
              className="absolute bottom-full left-0 z-30 mb-2 flex flex-wrap gap-1 rounded-2xl border border-[#d4af37]/28 bg-[#0b0b10]/98 p-1.5 shadow-2xl backdrop-blur-xl"
            >
              {INPUT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onModeChange(m.id);
                    setModeMenuOpen(false);
                    requestAnimationFrame(() => textareaRef.current?.focus());
                  }}
                  className={cn(
                    'rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
                    inputMode === m.id
                      ? 'bg-[#d4af37]/20 text-[#f2d77e]'
                      : 'text-[#b7b0a0] hover:bg-white/[0.06] hover:text-[#f7f4ec]'
                  )}
                >
                  {m.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setModeMenuOpen((v) => !v)}
            aria-label="Change input mode"
            className="mb-0.5 inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-[11px] font-semibold text-[#f2d77e] whitespace-nowrap transition-colors hover:border-[#d4af37]/45"
          >
            <span>{activeMode.label}</span>
            <ChevronRight className={cn('h-3 w-3 transition-transform', modeMenuOpen && 'rotate-90')} />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={activeMode.hint}
            aria-label="What do you do?"
            className="max-h-32 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-[#f7f4ec] placeholder:text-[#787368] focus:outline-none sm:text-[15px]"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isGenerating}
            aria-label="Send story action"
            className="lb-gold-btn mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full disabled:opacity-35"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
