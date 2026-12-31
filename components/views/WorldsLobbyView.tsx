'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  LogIn,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  User as UserIcon,
  Users,
} from 'lucide-react';
import type { Campaign, CustomWorld, DifficultyId, GameModeId, UniverseId } from '@/lib/types';
import { UNIVERSE_LIST, getUniverse } from '@/lib/universes';
import { getUniverseLorebook } from '@/lib/universes/lorebook-db';
import { getUniverseBackdrop } from '@/lib/engines/campaign-progression';
import {
  getEffectiveNpcRank,
  getNpcRankMeta,
  resolveStartingLocationNpcIds,
} from '@/lib/engines/npc-rank-engine';
import { CharacterPortrait } from '@/components/ui/CharacterPortrait';
import { cn } from '@/lib/utils';

export interface LobbySetupConfig {
  universeId: UniverseId;
  eraId: string;
  scenarioId: string;
  mode: GameModeId;
  difficulty: DifficultyId;
  narrationMode: Campaign['narrationMode'];
  companionIds: string[];
  customPremise?: string;
}

interface WorldsLobbyViewProps {
  campaigns: Campaign[];
  customWorlds: CustomWorld[];
  selectedUniverseId: UniverseId | null;
  onSelectUniverse: (id: UniverseId | null) => void;
  onOpenCampaign: (campaignId: string) => void;
  onLaunchFromLobby: (config: LobbySetupConfig) => void;
  onCreateCustomFromLobby: (config: LobbySetupConfig) => void;
  onOpenWorldStudio: () => void;
  onPlayCustomWorld: (world: CustomWorld) => void;
  onOpenSettings: () => void;
  accountName?: string | null;
  accountPhotoUrl?: string | null;
  authBusy?: boolean;
  onSignIn?: () => void;
}

export function WorldsLobbyView({
  campaigns,
  customWorlds,
  selectedUniverseId,
  onSelectUniverse,
  onOpenCampaign,
  onLaunchFromLobby,
  onCreateCustomFromLobby,
  onOpenWorldStudio,
  onPlayCustomWorld,
  onOpenSettings,
  accountName,
  accountPhotoUrl,
  authBusy,
  onSignIn,
}: WorldsLobbyViewProps) {
  const [hubTab, setHubTab] = useState<'worlds' | 'chronicles'>('worlds');
  const [search, setSearch] = useState('');

  // Staging Lobby state
  const [lobbyStep, setLobbyStep] = useState<number>(1);
  const [eraId, setEraId] = useState<string>('');
  const [scenarioId, setScenarioId] = useState<string>('');
  const [difficulty, setDifficulty] = useState<DifficultyId>('balanced');
  const [narrationMode, setNarrationMode] = useState<Campaign['narrationMode']>('immersive');
  const [customPremise, setCustomPremise] = useState('');

  const selectedUniverse = selectedUniverseId ? getUniverse(selectedUniverseId) : null;

  const openUniverseLobby = (uid: UniverseId) => {
    const u = getUniverse(uid);
    setEraId(u.eras[0].id);
    setScenarioId(u.scenarios[0].id);
    setCustomPremise('');
    setLobbyStep(1);
    onSelectUniverse(uid);
  };

  const filteredUniverses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return UNIVERSE_LIST;
    return UNIVERSE_LIST.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.shortName.toLowerCase().includes(q) ||
        u.tagline.toLowerCase().includes(q)
    );
  }, [search]);

  if (selectedUniverse) {
    const backdrop = getUniverseBackdrop(selectedUniverse.id);
    const activeEra = selectedUniverse.eras.find((e) => e.id === eraId) ?? selectedUniverse.eras[0];
    const activeScenario =
      selectedUniverse.scenarios.find((s) => s.id === scenarioId) ?? selectedUniverse.scenarios[0];
    const loreCount = getUniverseLorebook(selectedUniverse.id).length;

    const naturalLocationIds = resolveStartingLocationNpcIds(
      selectedUniverse.id,
      activeScenario.locationId,
      activeScenario.presentNpcIds
    );
    const naturalLocationNpcs = naturalLocationIds
      .map((id) => selectedUniverse.npcs.find((n) => n.id === id))
      .filter((n): n is NonNullable<typeof n> => Boolean(n));

    const currentConfig: LobbySetupConfig = {
      universeId: selectedUniverse.id,
      eraId: activeEra.id,
      scenarioId: activeScenario.id,
      mode: 'open_world',
      difficulty,
      narrationMode,
      companionIds: [],
      customPremise: customPremise.trim() || undefined,
    };

    return (
      <div className="min-h-screen bg-[#060608] text-[#f7f4ec]">
        {/* Hero Banner */}
        <div className="relative h-64 sm:h-72 w-full overflow-hidden border-b border-[#d4af37]/20">
          <Image
            src={backdrop}
            alt={selectedUniverse.name}
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover scale-[1.08] opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-[#060608]/55 to-[#060608]/30" />

          <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-between px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectUniverse(null)}
                className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#08080b]/80 px-4 py-2 text-xs font-semibold text-[#f2d77e] backdrop-blur-md transition-colors hover:border-[#f2d77e]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sanctum
              </button>
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#d4af37]">
                {selectedUniverse.npcs.length} Canon NPCs · {loreCount} Lorebook Chapters
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f2d77e]">
                {selectedUniverse.genre}
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-[#f7f4ec]">
                {selectedUniverse.name}
              </h1>
              <p className="max-w-2xl text-sm text-[#d9d2c5]">{selectedUniverse.tagline}</p>
            </div>
          </div>
        </div>

        {/* 3-Step Staging Lobby */}
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6 pb-20">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {[
              { n: 1, label: 'World Era' },
              { n: 2, label: 'Starting Location' },
              { n: 3, label: 'Launch Chronicle' },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => setLobbyStep(s.n)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all',
                  lobbyStep === s.n
                    ? 'border-[#f2d77e] bg-gradient-to-r from-[#d4af37] to-[#f2d77e] text-[#060608]'
                    : 'border-white/10 bg-[#101016] text-[#a39e93] hover:text-[#f7f4ec]'
                )}
              >
                <span>{s.n}.</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={lobbyStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {lobbyStep === 1 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {selectedUniverse.eras.map((era) => {
                    const active = era.id === activeEra.id;
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => setEraId(era.id)}
                        className={cn(
                          'rounded-2xl border p-5 text-left transition-all',
                          active
                            ? 'border-[#d4af37] bg-[#19150c]'
                            : 'border-white/10 bg-[#101016] hover:border-[#d4af37]/35'
                        )}
                      >
                        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                          {era.periodLabel}
                        </div>
                        <div className="mt-1 font-serif text-lg font-bold text-[#f7f4ec]">{era.title}</div>
                        <p className="mt-2 text-xs leading-relaxed text-[#a39e93]">{era.description}</p>
                      </button>
                    );
                  })}
                </div>
              )}

              {lobbyStep === 2 && (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {selectedUniverse.scenarios.map((sc) => {
                      const active = sc.id === activeScenario.id;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => setScenarioId(sc.id)}
                          className={cn(
                            'rounded-2xl border p-5 text-left transition-all flex flex-col justify-between',
                            active
                              ? 'border-[#d4af37] bg-[#19150c]'
                              : 'border-white/10 bg-[#101016] hover:border-[#d4af37]/35'
                          )}
                        >
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d4af37]">
                              {sc.canonStatus}
                            </div>
                            <div className="mt-1 font-serif text-base font-bold text-[#f7f4ec]">
                              {sc.title}
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#a39e93]">{sc.premise}</p>
                          </div>
                          <div className="mt-3 pt-3 border-t border-white/[0.06] text-[11px] text-[#f2d77e]">
                            Objective: {sc.startingObjective}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#101016] p-4 space-y-2">
                    <label htmlFor="custom-premise" className="text-xs font-semibold text-[#f2d77e]">
                      Optional Custom Twist / Opening Direction
                    </label>
                    <textarea
                      id="custom-premise"
                      rows={2}
                      value={customPremise}
                      onChange={(e) => setCustomPremise(e.target.value)}
                      placeholder="Leave empty for authentic canon entry, or describe your own arrival twist..."
                      className="w-full resize-none rounded-xl border border-white/10 bg-[#15151c] p-3 text-sm text-[#f7f4ec] placeholder:text-[#706c64] focus:border-[#d4af37] focus:outline-none"
                    />
                  </div>
                  {/* Read-only preview of NPCs naturally stationed at this starting location */}
                  <div className="rounded-2xl border border-white/10 bg-[#101016] p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#f2d77e]">
                        Naturally Present at This Location
                      </span>
                      <span className="text-[#8e887a] lb-tabular">
                        {naturalLocationNpcs.length} resident{naturalLocationNpcs.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9c9689]">
                      Starting encounters follow the location naturally — no hand-picked companion roster. New NPCs and monsters appear as your story diverges.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {naturalLocationNpcs.map((npc) => {
                        const rank = getEffectiveNpcRank(npc);
                        const meta = getNpcRankMeta(rank);
                        return (
                          <div
                            key={npc.id}
                            className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#15151d] px-3 py-2"
                          >
                            <CharacterPortrait
                              name={npc.name}
                              monogram={npc.monogram}
                              accentHex={npc.accentHex}
                              portraitUrl={npc.portraitUrl}
                              size="xs"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-[#f7f4ec]">
                                {npc.name}
                              </div>
                              <div className={cn('text-[10px] font-medium', meta.textColor)}>
                                {rank} Rank · {npc.title}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {lobbyStep === 3 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#101016] p-5 space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d4af37]">
                      Difficulty &amp; Stakes
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['story_focused', 'balanced', 'hard'] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDifficulty(d)}
                          className={cn(
                            'rounded-xl border py-2 text-xs font-semibold capitalize',
                            difficulty === d
                              ? 'border-[#d4af37] bg-[#19150c] text-[#f2d77e]'
                              : 'border-white/10 bg-[#15151c] text-[#a39e93]'
                          )}
                        >
                          {d.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#101016] p-5 space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d4af37]">
                      Narration Style
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['immersive', 'cinematic', 'light_novel'] as const).map((nm) => (
                        <button
                          key={nm}
                          type="button"
                          onClick={() => setNarrationMode(nm)}
                          className={cn(
                            'rounded-xl border py-2 text-xs font-semibold capitalize',
                            narrationMode === nm
                              ? 'border-[#d4af37] bg-[#19150c] text-[#f2d77e]'
                              : 'border-white/10 bg-[#15151c] text-[#a39e93]'
                          )}
                        >
                          {nm.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d4af37]/16 pt-5">
            <button
              type="button"
              onClick={() => onCreateCustomFromLobby(currentConfig)}
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[#d4af37]/40 bg-[#14120c] px-5 text-sm font-semibold text-[#f2d77e] transition-colors hover:border-[#f2d77e] hover:bg-[#1c180f]"
            >
              <Sparkles className="h-4 w-4" />
              Build 15-Step Custom Character
            </button>

            <div className="flex items-center gap-2.5">
              {lobbyStep < 3 && (
                <button
                  type="button"
                  onClick={() => setLobbyStep((s) => s + 1)}
                  className="inline-flex h-12 items-center gap-2 rounded-2xl border border-white/12 bg-[#14141b] px-5 text-sm font-semibold text-[#f7f4ec] hover:border-[#d4af37]/45"
                >
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onLaunchFromLobby(currentConfig)}
                className="lb-gold-btn inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm"
              >
                <Play className="h-4 w-4 fill-current" />
                Enter {selectedUniverse.shortName}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const latestCampaign = campaigns[0];

  return (
    <div className="min-h-screen bg-[#060608] text-[#f7f4ec]">
      {/* Clean 3-Zone Obsidian & Gold Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#d4af37]/16 bg-[#060608]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-gradient-to-br from-[#d4af37]/20 to-[#0e0e14] text-[#f2d77e]">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-serif text-lg font-bold tracking-[0.14em] lb-gold-text">
              LOREBOX
            </span>
          </div>

          <nav aria-label="Hub navigation" className="hidden sm:flex items-center gap-1">
            {(
              [
                { id: 'worlds', label: 'Anime Realms' },
                { id: 'chronicles', label: `Chronicles (${campaigns.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHubTab(tab.id)}
                className={cn(
                  'relative px-4 py-2 text-sm font-semibold transition-colors',
                  hubTab === tab.id ? 'text-[#f2d77e]' : 'text-[#a39e93] hover:text-[#f7f4ec]'
                )}
              >
                {tab.label}
                {hubTab === tab.id && (
                  <motion.span
                    layoutId="hub-nav-underline"
                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#f2d77e]"
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenWorldStudio}
              aria-label="World Studio"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#d4af37]/30 bg-[#14120c] px-3.5 text-xs font-semibold text-[#f2d77e] transition-colors hover:border-[#f2d77e]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">World Studio</span>
            </button>
            {accountName ? (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label={`Cloud account ${accountName}`}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#d4af37]/30 bg-[#12100a] px-2.5 text-xs font-semibold text-[#f7f4ec] transition-colors hover:border-[#f2d77e]"
              >
                {accountPhotoUrl ? (
                  <Image
                    src={accountPhotoUrl}
                    alt={accountName}
                    width={22}
                    height={22}
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full object-cover ring-1 ring-[#d4af37]/40"
                  />
                ) : (
                  <UserIcon className="h-3.5 w-3.5 text-[#f2d77e]" />
                )}
                <span className="hidden sm:inline max-w-[100px] truncate">{accountName.split(' ')[0]}</span>
              </button>
            ) : (
              onSignIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={authBusy}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-[#f7f4ec] transition-colors hover:border-[#d4af37]/50 hover:text-[#f2d77e] disabled:opacity-50"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>{authBusy ? 'Signing In...' : 'Sign In'}</span>
                </button>
              )
            )}
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open LoreBox settings"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#a39e93] hover:border-[#d4af37]/45 hover:text-[#f2d77e]"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-10 pb-20">
        {/* Bespoke Obsidian & Gold Hero Sanctum */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-3xl border border-[#d4af37]/25 bg-[#0b0b10] min-h-[340px] sm:min-h-[380px] flex items-end"
        >
          <Image
            src="/images/hero-sanctum.jpg"
            alt="LoreBox Obsidian and Gold Archive Sanctum"
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060608]/95 via-[#060608]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-transparent to-[#060608]/35" />

          <div className="relative z-10 max-w-2xl p-6 sm:p-10 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f2d77e]">
              Canon Anime RPG · 208 Living Characters
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-[#f7f4ec]">
              Step Inside the Chronicle. Command the Canon.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#d9d2c5]">
              Enter living anime realms powered by full-season Lorebook intelligence, verified official character casts, and branching timelines where every choice alters history.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {latestCampaign && (
                <button
                  type="button"
                  onClick={() => onOpenCampaign(latestCampaign.id)}
                  className="lb-gold-btn inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Resume {latestCampaign.title}
                </button>
              )}
              <button
                type="button"
                onClick={() => openUniverseLobby('slime')}
                className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[#d4af37]/35 bg-[#0e0e13]/85 px-5 text-sm font-semibold text-[#f7f4ec] backdrop-blur-md transition-colors hover:border-[#f2d77e] hover:text-[#f2d77e]"
              >
                <Compass className="h-4 w-4 text-[#d4af37]" />
                Start New Saga
              </button>
            </div>
          </div>
        </motion.section>

        {/* Featured Anime Worlds Grid */}
        {hubTab === 'worlds' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                  Featured Realms
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#f7f4ec] mt-0.5">
                  Choose Your Anime Universe
                </h2>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#706c64]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search realms..."
                  aria-label="Search anime realms"
                  className="h-10 w-full rounded-xl border border-white/10 bg-[#101016] pl-9 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#706c64] focus:border-[#d4af37]/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {filteredUniverses.map((u, idx) => {
                const backdrop = getUniverseBackdrop(u.id);
                const topCast = u.npcs.filter((n) => Boolean(n.portraitUrl)).slice(0, 5);
                const loreEntries = getUniverseLorebook(u.id);
                return (
                  <motion.article
                    key={u.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-[#d4af37]/18 bg-[#0e0e13] transition-all hover:border-[#d4af37]/55 hover:shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
                  >
                    <div className="relative h-52 w-full overflow-hidden">
                      <Image
                        src={backdrop}
                        alt={u.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 420px"
                        referrerPolicy="no-referrer"
                        className="object-cover scale-[1.08] transition-transform duration-500 group-hover:scale-[1.13]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e13] via-[#0e0e13]/30 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-semibold text-[#f2d77e]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {u.npcs.length} Canon NPCs
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" />
                          {loreEntries.length} Lore Chapters
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                      <div className="space-y-2">
                        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d4af37]">
                          {u.genre}
                        </div>
                        <h3 className="font-serif text-xl font-bold leading-snug text-[#f7f4ec]">
                          {u.name}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#a39e93] line-clamp-3">
                          {u.description}
                        </p>
                      </div>

                      {/* Official AniList Cast Strip */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                        <div className="flex -space-x-2.5">
                          {topCast.map((npc) => (
                            <CharacterPortrait
                              key={npc.id}
                              name={npc.name}
                              monogram={npc.monogram}
                              accentHex={npc.accentHex}
                              portraitUrl={npc.portraitUrl}
                              size="sm"
                              className="ring-2 ring-[#0e0e13]"
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => openUniverseLobby(u.id)}
                          className="lb-gold-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
                        >
                          Enter World
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        )}

        {/* Active Chronicles Shelf */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                Saved Timelines
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#f7f4ec] mt-0.5">
                Active Chronicles
              </h2>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {campaigns.map((camp) => {
              const u = getUniverse(camp.universeId);
              return (
                <button
                  key={camp.id}
                  type="button"
                  onClick={() => onOpenCampaign(camp.id)}
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#0e0e13] p-4 text-left transition-all hover:border-[#d4af37]/50 hover:bg-[#14120c]"
                >
                  <CharacterPortrait
                    name={camp.character.name}
                    monogram={camp.character.monogram}
                    accentHex={camp.character.accentHex}
                    portraitUrl={camp.character.portraitUrl}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d4af37]">
                      {u.shortName} · Chapter {camp.chapter} · Turn {camp.turnCount}
                    </div>
                    <div className="truncate font-serif text-lg font-bold text-[#f7f4ec] group-hover:text-[#f2d77e] transition-colors">
                      {camp.title}
                    </div>
                    <div className="truncate text-xs text-[#a39e93]">
                      {camp.character.name} (Lv.{camp.character.level} {camp.character.race}) · {camp.currentSceneTitle}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#d4af37] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Custom Worlds Shelf (if user created any) */}
        {customWorlds.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#f7f4ec]">Your Forged Worlds</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {customWorlds.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#d4af37]/20 bg-[#0e0e13] p-4"
                >
                  <div className="min-w-0">
                    <div className="font-serif text-base font-bold text-[#f7f4ec]">{w.name}</div>
                    <div className="truncate text-xs text-[#a39e93] mt-0.5">{w.tagline}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayCustomWorld(w)}
                    className="lb-gold-btn rounded-xl px-4 py-2 text-xs shrink-0"
                  >
                    Play
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
