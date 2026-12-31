'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUp,
  Layers,
  MapPin,
  Play,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CustomWorld, UniverseId } from '@/lib/types';
import { cn } from '@/lib/utils';

interface WorldStudioViewProps {
  customWorlds: CustomWorld[];
  onBack: () => void;
  onAddWorld: (world: CustomWorld) => void;
  onDeleteWorld: (worldId: string) => void;
  onPlayCustomWorld: (world: CustomWorld) => void;
}

const BUILDER_STEPS = [
  { num: 1, title: 'Brainstorm Concept', detail: 'Core premise, conflict, and world hook.' },
  { num: 2, title: 'Genre & Tone', detail: 'Isekai nation-building, arcane academy, or dark supernatural.' },
  { num: 3, title: 'Power System', detail: 'Skills, magicule/source laws, and evolution tiers.' },
  { num: 4, title: 'Map Structure', detail: 'Regions, borders, strongholds, and danger zones.' },
  { num: 5, title: 'Balance & Growth', detail: 'Starting scenarios, factions, and progression pacing.' },
];

export function WorldStudioView({
  customWorlds,
  onBack,
  onAddWorld,
  onDeleteWorld,
  onPlayCustomWorld,
}: WorldStudioViewProps) {
  const [activeTab, setActiveTab] = useState<'worlds' | 'mods'>('worlds');
  const [search, setSearch] = useState('');
  const [prompt, setPrompt] = useState('');
  const [baseUniverseId, setBaseUniverseId] = useState<UniverseId>('slime');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const worldsOnly = useMemo(() => customWorlds.filter((w) => !w.isMod), [customWorlds]);
  const modsOnly = useMemo(() => customWorlds.filter((w) => Boolean(w.isMod)), [customWorlds]);

  const displayedList = useMemo(() => {
    const src = activeTab === 'worlds' ? worldsOnly : modsOnly;
    const q = search.trim().toLowerCase();
    if (!q) return src;
    return src.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.tagline.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q)
    );
  }, [activeTab, worldsOnly, modsOnly, search]);

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (trimmed.length < 4 || isCreating) return;
    setIsCreating(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/world', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          baseUniverseId,
          isMod: activeTab === 'mods',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.world) {
        setError(data.error || 'Could not generate world.');
        return;
      }
      onAddWorld(data.world as CustomWorld);
      setPrompt('');
    } catch {
      setError('Network error contacting World Studio.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] text-[#f7f4ec]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#d4af37]/15 bg-[#060608]/92 px-4 py-3.5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to LoreBox Hub"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af37]/25 bg-white/[0.03] text-[#b7b0a0] transition-colors hover:border-[#d4af37]/55 hover:text-[#f2d77e]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#f7f4ec]">
              What will you forge today?
            </h1>
            <p className="text-xs text-[#8e887a]">LoreBox World Studio · Powered by OpenRouter</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        {/* Worlds | Mods Toggle + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('worlds')}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all',
                activeTab === 'worlds'
                  ? 'border-[#d4af37]/60 bg-[#1a150c] text-[#f2d77e]'
                  : 'border-white/10 bg-[#0f0f15] text-[#9c9689] hover:text-[#f7f4ec]'
              )}
            >
              <span>Worlds</span>
              <span className="text-xs opacity-75 lb-tabular">{worldsOnly.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mods')}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all',
                activeTab === 'mods'
                  ? 'border-[#d4af37]/60 bg-[#1a150c] text-[#f2d77e]'
                  : 'border-white/10 bg-[#0f0f15] text-[#9c9689] hover:text-[#f7f4ec]'
              )}
            >
              <span>Mods</span>
              <span className="text-xs opacity-75 lb-tabular">{modsOnly.length}</span>
            </button>
          </div>

          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              aria-label={`Search ${activeTab}`}
              className="h-10 w-full rounded-xl border border-[#d4af37]/18 bg-[#0f0f15] pl-10 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Bring Your World To Life Composer */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-5 rounded-3xl border border-[#d4af37]/20 bg-gradient-to-b from-[#12100d] to-[#0c0c12] p-6 sm:p-8"
        >
          <div className="space-y-1.5 text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#f7f4ec] sm:text-3xl">
              {activeTab === 'worlds' ? 'Bring your realm to life' : 'Forge a canon world mod'}
            </h2>
            <p className="text-sm text-[#b7b0a0]">
              Describe the setting, factions, power system, or crossover twist you want to build.
            </p>
          </div>

          {/* Base Rule Engine Template */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-[#8e887a]">Rules Engine Base:</span>
            {(
              [
                { id: 'slime', label: 'Tempest (Skills & Nation)' },
                { id: 'misfit', label: 'Delsgade (Source & Academy)' },
                { id: 'dxd', label: 'Kuoh (Peerage & Sacred Gears)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBaseUniverseId(opt.id)}
                className={cn(
                  'rounded-lg border px-2.5 py-1 font-medium transition-colors',
                  baseUniverseId === opt.id
                    ? 'border-[#d4af37]/55 bg-[#d4af37]/15 text-[#f2d77e]'
                    : 'border-white/10 bg-white/[0.03] text-[#9c9689] hover:text-[#f7f4ec]'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border border-[#d4af37]/25 bg-[#0a0a0f] p-4 focus-within:border-[#f2d77e]/65">
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                activeTab === 'worlds'
                  ? 'A gilded citadel above the clouds where exiled Dragonoids forge star-forged contracts...'
                  : 'An expansion mod adding the Crimson Moon Tournament to Jura Tempest with 3 rogue Demon Lords...'
              }
              aria-label="Describe your custom world or mod"
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#f7f4ec] placeholder:text-[#7f796c] focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#8e887a]">
                Generates regions, factions, power system &amp; playable scenarios
              </span>
              <button
                type="button"
                disabled={prompt.trim().length < 4 || isCreating}
                onClick={handleGenerate}
                className="lb-gold-btn inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm"
              >
                <span>{isCreating ? 'Forging...' : activeTab === 'worlds' ? 'Create world' : 'Create mod'}</span>
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>

          {error && <p className="text-center text-xs text-rose-400">{error}</p>}

          {/* 5-Step Guided Builder Architecture Strip */}
          <div className="grid gap-2 pt-2 sm:grid-cols-5">
            {BUILDER_STEPS.map((st) => (
              <div key={st.num} className="rounded-xl border border-[#d4af37]/12 bg-[#0e0e14] p-3">
                <div className="text-[11px] font-bold text-[#f2d77e]">
                  {st.num}. {st.title}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#8e887a]">{st.detail}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Created Worlds / Mods Shelf */}
        {displayedList.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-[#d4af37]/80">
              Your {activeTab === 'worlds' ? 'Custom Worlds' : 'World Mods'} ({displayedList.length})
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {displayedList.map((w) => (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col justify-between space-y-4 rounded-2xl border border-[#d4af37]/20 bg-[#0f0f15] p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-[#f2d77e]" />
                          <h4 className="font-display text-base font-bold text-[#f7f4ec]">{w.name}</h4>
                        </div>
                        <p className="mt-0.5 text-xs text-[#d4af37]">{w.genre}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteWorld(w.id)}
                        aria-label={`Delete ${w.name}`}
                        className="rounded-lg p-1.5 text-[#8e887a] transition-colors hover:bg-white/10 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-[#b7b0a0]">{w.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#d4af37]/20 bg-[#d4af37]/10 px-2 py-0.5 text-[11px] text-[#f2d77e]">
                        <Layers className="h-3 w-3" />
                        {w.powerSystemName}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#c9c2b2]">
                        <MapPin className="h-3 w-3 text-emerald-400" />
                        {w.regions.length} Regions
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onPlayCustomWorld(w)}
                    className="lb-gold-btn inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm"
                  >
                    <Play className="h-4 w-4" />
                    Launch Adventure
                  </button>
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
