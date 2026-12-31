'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Markdown from 'react-markdown';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  Bookmark,
  Copy,
  GitBranch,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  Ability,
  Campaign,
  DirectorSettings,
  InputMode,
  InventoryItem,
  NpcProfile,
  ReaderSettings,
} from '@/lib/types';
import { getUniverse } from '@/lib/universes';
import { getUniverseBackdrop } from '@/lib/engines/progression-engine';
import { formatWorldClock } from '@/lib/engines/timeline-engine';
import {
  estimateNpcHealth,
  getEffectiveNpcRank,
  getNpcRankMeta,
  groupNpcsByRank,
  resolveCampaignNpcs,
} from '@/lib/engines/npc-rank-engine';
import { CharacterPortrait } from '@/components/ui/CharacterPortrait';
import { ComposerDock } from '@/components/views/reader/ComposerDock';
import { TurnEngineReceipt } from '@/components/views/reader/TurnEngineReceipt';
import { NpcProfileModal } from '@/components/views/reader/NpcProfileModal';
import { cn } from '@/lib/utils';

interface StoryReaderViewProps {
  campaign: Campaign;
  settings: ReaderSettings;
  directorSettings: DirectorSettings;
  isGenerating: boolean;
  errorMessage: string | null;
  onBackToLobby: () => void;
  onSendTurn: (text: string, mode: InputMode) => void;
  onUseAbility: (ability: Ability) => void;
  onUseItem: (item: InventoryItem) => void;
  onOpenOverlay: (overlay: 'character' | 'journal' | 'map' | 'assistant' | 'settings') => void;
  onToggleBookmark: (messageId: string) => void;
  onForkFromMessage: (messageId: string) => void;
  onRegenerateLastTurn: () => void;
  onCopyText: (text: string) => void;
  onUndoTurn: () => void;
}

export function StoryReaderView({
  campaign,
  settings,
  directorSettings,
  isGenerating,
  errorMessage,
  onBackToLobby,
  onSendTurn,
  onUseAbility,
  onUseItem,
  onOpenOverlay,
  onToggleBookmark,
  onForkFromMessage,
  onRegenerateLastTurn,
  onCopyText,
  onUndoTurn,
}: StoryReaderViewProps) {
  const universe = getUniverse(campaign.universeId);
  const backdropSrc = getUniverseBackdrop(campaign.universeId);
  const currentLocation =
    universe.locations.find((l) => l.id === campaign.currentLocationId) ?? universe.locations[0];

  const [inputText, setInputText] = useState('');
  const [inputMode, setInputMode] = useState<InputMode>('act');
  const [inspectedNpc, setInspectedNpc] = useState<NpcProfile | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [showJumpBottom, setShowJumpBottom] = useState(false);

  const feedRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const allNpcs = useMemo(() => resolveCampaignNpcs(campaign), [campaign]);

  const presentNpcs = useMemo(() => {
    return campaign.presentNpcIds
      .map((id) => allNpcs.find((n) => n.id === id))
      .filter((n): n is NpcProfile => Boolean(n));
  }, [campaign.presentNpcIds, allNpcs]);

  const groupedPresent = useMemo(
    () => groupNpcsByRank(presentNpcs, campaign.npcRankOverrides),
    [presentNpcs, campaign.npcRankOverrides]
  );

  const visibleMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaign.messages.filter((m) => {
      if (bookmarksOnly && !m.bookmarked) return false;
      if (!q) return true;
      const inDialogue = m.dialogue?.some(
        (d) => d.text.toLowerCase().includes(q) || d.speaker.toLowerCase().includes(q)
      );
      return m.text.toLowerCase().includes(q) || Boolean(inDialogue);
    });
  }, [campaign.messages, searchQuery, bookmarksOnly]);

  const lastNarratorId = useMemo(() => {
    for (let i = campaign.messages.length - 1; i >= 0; i -= 1) {
      if (campaign.messages[i].role === 'narrator') return campaign.messages[i].id;
    }
    return null;
  }, [campaign.messages]);

  const latestSuggestions = useMemo(() => {
    for (let i = campaign.messages.length - 1; i >= 0; i -= 1) {
      const m = campaign.messages[i];
      if (m.role === 'narrator' && m.suggestedActions?.length) return m.suggestedActions;
    }
    return [];
  }, [campaign.messages]);

  const hp = campaign.character.resources.find((r) => r.key === 'hp');
  const hpPct = hp ? Math.min(100, Math.round((hp.current / Math.max(1, hp.max)) * 100)) : 100;
  const worldClockLabel = formatWorldClock(campaign.clock);
  const shortClockLabel = `Day ${campaign.clock.day} · ${String(campaign.clock.hour).padStart(2, '0')}:${String(campaign.clock.minute).padStart(2, '0')}`;

  useEffect(() => {
    if (!showJumpBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [campaign.messages.length, isGenerating, showJumpBottom]);

  const handleFeedScroll = () => {
    const el = feedRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowJumpBottom(distanceFromBottom > 220);
  };

  const scrollToBottom = () => {
    setShowJumpBottom(false);
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  const resolveSpeakerNpc = (speakerName: string, npcId?: string): NpcProfile | undefined => {
    if (npcId) {
      const exact = allNpcs.find((n) => n.id === npcId);
      if (exact) return exact;
    }
    const lower = speakerName.toLowerCase();
    return allNpcs.find(
      (n) =>
        n.name.toLowerCase() === lower ||
        lower.includes(n.name.toLowerCase().split(' ')[0])
    );
  };

  const handleDirectNpcMessage = (npc: NpcProfile, message: string) => {
    setInspectedNpc(null);
    const firstName = npc.name.split(' ')[0];
    onSendTurn(`${firstName}, ${message}`, 'speak');
  };

  const triggerSubmit = () => {
    if (!inputText.trim() || isGenerating) return;
    onSendTurn(inputText, inputMode);
    setInputText('');
    setShowJumpBottom(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const fontClass =
    settings.fontFamily === 'sans'
      ? 'font-sans'
      : settings.fontFamily === 'mono'
      ? 'font-mono'
      : 'font-serif';

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#060608] text-[#f7f4ec]">
      {/* Atmospheric Blurred Location Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src={backdropSrc}
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          aria-hidden
          className="scale-105 object-cover opacity-[0.22] blur-[3px]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,6,8,0.82) 0%, rgba(8,8,12,0.72) 40%, rgba(6,6,8,0.92) 86%, rgba(6,6,8,0.98) 100%)',
          }}
        />
      </div>

      {/* Main Column */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Clean Compact Header with Live Story Time & Location */}
        <header className="shrink-0 border-b border-white/[0.07] bg-[#08080c]/80 backdrop-blur-xl">
          <div className="mx-auto flex h-12 max-w-4xl items-center justify-between gap-2 px-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={onBackToLobby}
                aria-label="Back to LoreBox Hub"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#cfc9bc] transition-colors hover:bg-white/[0.06] hover:text-[#f2d77e] md:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenOverlay('map')}
                aria-label="Open world atlas for current location"
                className="flex min-w-0 items-center gap-1.5 text-left text-xs transition-colors hover:text-[#f2d77e]"
              >
                <span className="shrink-0 font-semibold text-[#f2d77e] lb-tabular">
                  {shortClockLabel}
                </span>
                <span aria-hidden="true" className="text-[#5e5950]">
                  ·
                </span>
                <span className="truncate text-[#e6e0d4]">{currentLocation.name}</span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search chronicle"
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                  searchOpen || bookmarksOnly
                    ? 'bg-[#d4af37]/15 text-[#f2d77e]'
                    : 'text-[#a39e93] hover:bg-white/[0.06] hover:text-[#f7f4ec]'
                )}
              >
                <Search className="h-4 w-4" />
              </button>

              {(campaign.undoStack?.length ?? 0) > 0 && (
                <button
                  type="button"
                  onClick={onUndoTurn}
                  aria-label="Undo last turn"
                  title="Undo last turn"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#a39e93] transition-colors hover:bg-white/[0.06] hover:text-[#f2d77e]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenOverlay('settings')}
                aria-label="Open story settings"
                className="hidden h-8 items-center rounded-lg px-2 text-[11px] font-medium text-[#cfc9bc] whitespace-nowrap transition-colors hover:bg-white/[0.06] hover:text-[#f2d77e] sm:inline-flex"
              >
                {settings.responseLength === 'quick'
                  ? 'Concise'
                  : settings.responseLength === 'detailed' || settings.responseLength === 'cinematic'
                  ? 'Rich'
                  : 'Standard'}
              </button>
            </div>
          </div>

          {/* Search & Bookmark Filter Bar (collapsible) */}
          <AnimatePresence initial={false}>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-t border-white/[0.06]"
              >
                <div className="mx-auto flex max-w-4xl items-center gap-2 px-3 py-2 sm:px-5">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter dialogue or narration..."
                    aria-label="Filter story turns"
                    className="h-8 flex-1 rounded-lg border border-white/10 bg-[#121218] px-3 text-xs text-[#f7f4ec] placeholder:text-[#787368] focus:border-[#d4af37] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setBookmarksOnly((v) => !v)}
                    className={cn(
                      'inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors',
                      bookmarksOnly
                        ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f2d77e]'
                        : 'border-white/10 text-[#a39e93] hover:text-[#f7f4ec]'
                    )}
                  >
                    <Bookmark className="h-3 w-3" />
                    Saved
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setBookmarksOnly(false);
                      setSearchOpen(false);
                    }}
                    aria-label="Close search"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#a39e93] hover:text-[#f7f4ec]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Horizontal Present Cast Portrait Strip (Player + NPCs in Scene with Thin HP Bars) */}
          <div className="mx-auto flex max-w-4xl items-center gap-2.5 overflow-x-auto px-3 py-2 no-scrollbar sm:px-5">
            {/* Player Portrait */}
            <button
              type="button"
              onClick={() => onOpenOverlay('character')}
              aria-label={`Open ${campaign.character.name} sheet`}
              className="group flex w-14 shrink-0 flex-col items-center gap-1 text-center"
            >
              <div className="relative h-12 w-12 overflow-hidden rounded-xl ring-1 ring-[#d4af37]/50 transition-transform group-hover:scale-[1.04]">
                <CharacterPortrait
                  name={campaign.character.name}
                  monogram={campaign.character.monogram}
                  accentHex={campaign.character.accentHex}
                  portraitUrl={campaign.character.portraitUrl}
                  size="sm"
                  className="h-full w-full rounded-none border-0"
                />
              </div>
              <div className="h-1 w-11 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
              <span className="w-full truncate text-[10px] font-semibold text-[#f2d77e]">
                {campaign.character.name.split(' ')[0]}
              </span>
            </button>

            <div className="h-9 w-px shrink-0 bg-white/[0.1]" aria-hidden="true" />

            {/* Present NPCs in Scene (grouped SS -> F order naturally via groupedPresent) */}
            {groupedPresent.flatMap((g) => g.npcs).map((npc) => {
              const rank = getEffectiveNpcRank(npc, campaign.npcRankOverrides);
              const rankMeta = getNpcRankMeta(rank);
              const npcHp = estimateNpcHealth(npc, campaign.npcRankOverrides);
              const isHostile = npc.initialRelation === 'Hostile';
              return (
                <button
                  key={npc.id}
                  type="button"
                  onClick={() => setInspectedNpc(npc)}
                  aria-label={`Inspect ${npc.name}, ${rank} Rank`}
                  title={`${npc.name} (${rank} Rank · ${npcHp.max} HP)`}
                  className="group flex w-14 shrink-0 flex-col items-center gap-1 text-center"
                >
                  <div
                    className={cn(
                      'relative h-12 w-12 overflow-hidden rounded-xl ring-1 transition-transform group-hover:scale-[1.04]',
                      isHostile
                        ? 'ring-rose-400/60'
                        : npc.isDynamic
                        ? 'ring-[#f2d77e]/60'
                        : 'ring-white/18 group-hover:ring-[#d4af37]/60'
                    )}
                  >
                    <CharacterPortrait
                      name={npc.name}
                      monogram={npc.monogram}
                      accentHex={npc.accentHex}
                      portraitUrl={npc.portraitUrl}
                      size="sm"
                      className="h-full w-full rounded-none border-0"
                    />
                  </div>
                  <div className="h-1 w-11 overflow-hidden rounded-full bg-white/15">
                    <div
                      className={cn(
                        'h-full w-full rounded-full bg-gradient-to-r',
                        isHostile ? 'from-rose-500 to-rose-300' : rankMeta.barColor
                      )}
                    />
                  </div>
                  <span className="w-full truncate text-[10px] font-medium text-[#e6e0d4]">
                    {npc.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Scrollable Editorial Chronicle Stream */}
        <div
          ref={feedRef}
          onScroll={handleFeedScroll}
          className="relative flex-1 overflow-y-auto px-4 py-6 sm:px-6"
        >
          <div
            className={cn('mx-auto flex max-w-3xl flex-col gap-6 pb-8', fontClass)}
            style={{ fontSize: `${settings.fontSize}px`, lineHeight: settings.lineHeight }}
          >
            {/* Opening Compact Location Card (Voyage Style) */}
            <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#0b0b10]/72 p-3 backdrop-blur-md">
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src={backdropSrc}
                  alt={currentLocation.name}
                  fill
                  sizes="80px"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-sans text-[#a9a397]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#f2d77e]">
                    <MapPin className="h-3 w-3" />
                    {currentLocation.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLocation.danger}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{worldClockLabel}</span>
                </div>
                <p className="mt-1 line-clamp-2 font-sans text-xs leading-relaxed text-[#cfc9bc]">
                  {currentLocation.description}
                </p>
              </div>
            </div>

            {/* Messages Stream — Clean Unboxed Editorial Flow */}
            {visibleMessages.map((msg) => {
              if (msg.role === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="mx-auto max-w-xl border-y border-[#d4af37]/16 px-3 py-2 text-center font-sans text-xs text-[#e5d4a1]"
                  >
                    <Markdown>{msg.text}</Markdown>
                  </div>
                );
              }

              if (msg.role === 'player') {
                const modeLabel =
                  msg.inputMode === 'speak'
                    ? 'You say'
                    : msg.inputMode === 'think'
                    ? 'Private thought'
                    : msg.inputMode === 'observe'
                    ? 'You observe'
                    : 'You';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-[#d4af37]/28 bg-[#18140d]/88 px-4 py-3 font-sans backdrop-blur-md">
                      <div className="mb-1 text-right text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d4af37]">
                        {modeLabel}
                      </div>
                      <p
                        className={cn(
                          'text-sm leading-relaxed text-[#f7f4ec]',
                          msg.inputMode === 'think' && 'italic text-[#dcd2bc]'
                        )}
                      >
                        {msg.inputMode === 'speak' ? `“${msg.text}”` : msg.text}
                      </p>
                    </div>
                  </motion.div>
                );
              }

              const isLastNarrator = msg.id === lastNarratorId;

              return (
                <motion.article
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  {/* Clean Turn Divider */}
                  <div className="flex items-center justify-center gap-3 font-sans">
                    <span className="h-px flex-1 bg-white/[0.08]" aria-hidden="true" />
                    <span className="text-[11px] font-medium text-[#9c9689] lb-tabular">
                      Turn {msg.turnNumber} · {msg.location}
                    </span>
                    <span className="h-px flex-1 bg-white/[0.08]" aria-hidden="true" />
                  </div>

                  {/* Crisp Editorial Prose (unboxed directly over blurred location backdrop) */}
                  <div className="lb-prose text-[#f3efe5] [text-shadow:0_1px_12px_rgba(0,0,0,0.85)]">
                    <Markdown>{msg.text}</Markdown>
                  </div>

                  {/* Inline Speaker Dialogue Lines (Voyage Sera Style with Whisper-Thin Hairline) */}
                  {msg.dialogue && msg.dialogue.length > 0 && (
                    <div className="space-y-4">
                      {msg.dialogue.map((line, i) => {
                        const npc = resolveSpeakerNpc(line.speaker, line.npcId);
                        const rank = npc ? getEffectiveNpcRank(npc, campaign.npcRankOverrides) : null;
                        return (
                          <div key={i} className="flex gap-3.5 pl-1">
                            <span
                              aria-hidden="true"
                              className="mt-1 w-px shrink-0 rounded-full bg-gradient-to-b from-[#e8958f]/85 via-[#d4af37]/55 to-transparent"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-baseline gap-x-2 font-sans text-xs">
                                <button
                                  type="button"
                                  onClick={() => npc && setInspectedNpc(npc)}
                                  className="font-bold tracking-[0.06em] uppercase text-[#ef9b92] hover:text-[#f2d77e] transition-colors"
                                >
                                  {line.speaker}
                                </button>
                                {line.tone && (
                                  <span className="italic text-[#a9a397]">- {line.tone}</span>
                                )}
                                {rank && (
                                  <span className="text-[10px] font-medium text-[#7e7a70]">
                                    · {rank} Rank
                                  </span>
                                )}
                              </div>
                              <p className="italic text-[#f7f4ec] [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]">
                                “{line.text}”
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Subtle Turn Footer: Engine Receipt + Quiet Actions */}
                  <div className="font-sans">
                    {directorSettings.showEngineReceipts &&
                      msg.engineChanges &&
                      msg.engineChanges.length > 0 && (
                        <TurnEngineReceipt
                          changes={msg.engineChanges}
                          promptStats={msg.promptStats}
                          latencyMs={msg.latencyMs}
                        />
                      )}

                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#7e7a70]">
                      <div className="truncate">
                        {msg.statChanges && msg.statChanges.length > 0 && (
                          <span className="font-medium text-emerald-400/90 lb-tabular">
                            {msg.statChanges.join(' · ')}
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onCopyText(msg.text)}
                          aria-label="Copy narration"
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/[0.06] hover:text-[#f7f4ec]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(msg.id)}
                          aria-label="Bookmark turn"
                          className={cn(
                            'flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/[0.06]',
                            msg.bookmarked ? 'text-[#f2d77e]' : 'hover:text-[#f7f4ec]'
                          )}
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onForkFromMessage(msg.id)}
                          aria-label="Fork timeline from turn"
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/[0.06] hover:text-[#f2d77e]"
                        >
                          <GitBranch className="h-3.5 w-3.5" />
                        </button>
                        {isLastNarrator && campaign.turnCount > 1 && (
                          <button
                            type="button"
                            disabled={isGenerating}
                            onClick={onRegenerateLastTurn}
                            aria-label="Regenerate last turn"
                            className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/[0.06] hover:text-[#f2d77e] disabled:opacity-40"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}

            {visibleMessages.length === 0 && (
              <div className="py-12 text-center font-sans text-xs text-[#9c9689]">
                No story entries match your current filter.
              </div>
            )}

            {/* Generating State */}
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 font-sans text-xs text-[#f2d77e]"
              >
                <Sparkles className="h-4 w-4 animate-spin text-[#d4af37]" />
                <span>Writing the next scene...</span>
              </motion.div>
            )}

            {errorMessage && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 font-sans text-xs text-rose-200">
                {errorMessage}
              </div>
            )}

            {/* Subtle Suggested Next Actions (Optional) */}
            {directorSettings.autoContinueHints && latestSuggestions.length > 0 && !isGenerating && (
              <div className="flex flex-wrap gap-1.5 pt-2 font-sans">
                {latestSuggestions.slice(0, 3).map((act, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSendTurn(act, inputMode)}
                    className="rounded-xl border border-white/10 bg-[#0d0d13]/75 px-3 py-1.5 text-left text-xs text-[#cfc9bc] backdrop-blur-md transition-colors hover:border-[#d4af37]/50 hover:text-[#f2d77e]"
                  >
                    {act}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} className="h-2" />
          </div>

          {/* Floating Jump to Bottom Pill */}
          <AnimatePresence>
            {showJumpBottom && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                onClick={scrollToBottom}
                aria-label="Jump to bottom"
                className="fixed bottom-32 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121218]/92 px-3.5 py-1.5 font-sans text-xs font-medium text-[#f7f4ec] shadow-xl backdrop-blur-xl transition-colors hover:border-[#d4af37]/55 hover:text-[#f2d77e] md:bottom-28"
              >
                <ArrowDown className="h-3.5 w-3.5" />
                <span>Jump to bottom</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Clean Composer Dock */}
        <footer className="shrink-0 bg-gradient-to-t from-[#060608] via-[#060608]/92 to-transparent px-3 pb-3 pt-2 sm:px-5 sm:pb-4">
          <ComposerDock
            campaign={campaign}
            inputText={inputText}
            inputMode={inputMode}
            isGenerating={isGenerating}
            textareaRef={textareaRef}
            onInputChange={setInputText}
            onModeChange={setInputMode}
            onSubmit={triggerSubmit}
            onSendQuick={(txt, mode) => onSendTurn(txt, mode)}
            onUseAbility={onUseAbility}
            onUseItem={onUseItem}
            onOpenSettings={() => onOpenOverlay('settings')}
          />
        </footer>
      </div>

      {/* Full-Bleed Voyage-Inspired NPC Profile Modal */}
      <AnimatePresence>
        {inspectedNpc && (
          <NpcProfileModal
            npc={inspectedNpc}
            relationship={campaign.relationships.find((r) => r.npcId === inspectedNpc.id)}
            rankOverrides={campaign.npcRankOverrides}
            onClose={() => setInspectedNpc(null)}
            onDirectMessage={handleDirectNpcMessage}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
