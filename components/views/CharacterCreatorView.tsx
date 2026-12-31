'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  Dice5,
  Package,
  Pencil,
  Search,
  Shuffle,
  Sparkles,
  Swords,
  Upload,
  Volume2,
} from 'lucide-react';
import type { CharacterProfile, UniverseId } from '@/lib/types';
import { getUniverse } from '@/lib/universes';
import {
  getWizardCatalog,
  type WizardOption,
  type WizardSelectionStepSpec,
} from '@/lib/character-creation-data';
import {
  buildCharacterFromWizard,
  createDefaultWizardDraft,
  randomizeWizardDraft,
  randomizeWizardStepSelection,
  type WizardDraftState,
} from '@/lib/engines/progression-engine';
import { ATTRIBUTE_LABELS } from '@/lib/engines/character-engine';
import { cn } from '@/lib/utils';

interface CharacterCreatorViewProps {
  universeId: UniverseId;
  onCancel: () => void;
  onComplete: (character: CharacterProfile) => void;
}

interface WizardStepMeta {
  num: number;
  key: string;
  label: string;
  canonTag?: string;
  spec?: WizardSelectionStepSpec;
}

const ATTR_SHORT: Record<string, string> = {
  strength: 'STR',
  agility: 'AGI',
  endurance: 'END',
  durability: 'DUR',
  intelligence: 'INT',
  perception: 'PER',
  magicPower: 'MAG',
  magicControl: 'CTRL',
  charisma: 'CHA',
  willpower: 'WIL',
  luck: 'LUK',
  potential: 'POT',
};

function formatOptionBonuses(opt: WizardOption): Array<{ key: string; label: string }> {
  const chips: Array<{ key: string; label: string }> = [];
  if (opt.statBonuses) {
    for (const [k, v] of Object.entries(opt.statBonuses)) {
      if (typeof v === 'number' && v > 0) {
        const shortLabel =
          ATTR_SHORT[k] ??
          (ATTRIBUTE_LABELS[k as keyof typeof ATTRIBUTE_LABELS] ?? k).slice(0, 3).toUpperCase();
        chips.push({ key: `stat_${k}`, label: `${shortLabel} +${v}` });
      }
    }
  }
  if (opt.hpBonus) chips.push({ key: 'hp', label: `HP +${opt.hpBonus}` });
  if (opt.energyBonus) chips.push({ key: 'energy', label: `Energy +${opt.energyBonus}` });
  if (opt.epBonus) chips.push({ key: 'ep', label: `+${opt.epBonus.toLocaleString()} EP` });
  return chips;
}

export function CharacterCreatorView({
  universeId,
  onCancel,
  onComplete,
}: CharacterCreatorViewProps) {
  const universe = getUniverse(universeId);
  const catalog = getWizardCatalog(universeId);

  const steps: WizardStepMeta[] = useMemo(() => {
    const selectionMetas: WizardStepMeta[] = catalog.selectionSteps.map((spec, idx) => ({
      num: idx + 2,
      key: spec.id,
      label: spec.label,
      canonTag: spec.canonTag,
      spec,
    }));
    const totalSelection = selectionMetas.length;
    return [
      { num: 1, key: 'basics', label: 'Basics' },
      ...selectionMetas,
      { num: totalSelection + 2, key: 'backstory', label: 'Backstory' },
      { num: totalSelection + 3, key: 'portrait', label: 'Portrait' },
      { num: totalSelection + 4, key: 'review', label: 'Review' },
    ];
  }, [catalog.selectionSteps]);

  const totalSteps = steps.length; // 15 steps per anime
  const backstoryStepNum = totalSteps - 2; // 13
  const portraitStepNum = totalSteps - 1; // 14
  const reviewStepNum = totalSteps; // 15

  const [step, setStep] = useState<number>(1);
  const [draft, setDraft] = useState<WizardDraftState>(() => createDefaultWizardDraft(universeId));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [isDraftingBackstory, setIsDraftingBackstory] = useState(false);

  const stepperNavRef = useRef<HTMLElement | null>(null);
  const activeStepBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const nav = stepperNavRef.current;
    const btn = activeStepBtnRef.current;
    if (nav && btn) {
      const targetLeft = btn.offsetLeft - nav.clientWidth / 2 + btn.clientWidth / 2;
      nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [step]);

  const previewChar = useMemo(() => buildCharacterFromWizard(draft), [draft]);

  const officialCastPortraits = useMemo(
    () =>
      universe.npcs
        .filter((n) => Boolean(n.portraitUrl))
        .slice(0, 8)
        .map((n) => ({
          id: `cast_${n.id}`,
          label: n.name,
          subtitle: `${n.title} · Official Art`,
          src: n.portraitUrl!,
        })),
    [universe.npcs]
  );

  const currentStepMeta = steps.find((s) => s.num === step) ?? steps[0];
  const currentSpec = currentStepMeta.spec;

  const navigateToStep = (target: number) => {
    setStep(Math.max(1, Math.min(totalSteps, target)));
    setSearchQuery('');
    setActiveCategory('ALL');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateDraft = (patch: Partial<WizardDraftState>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleOption = (spec: WizardSelectionStepSpec, optionId: string) => {
    setDraft((prev) => {
      const current = prev.selections[spec.id] ?? [];
      if (spec.maxSelect <= 1) {
        return {
          ...prev,
          selections: { ...prev.selections, [spec.id]: [optionId] },
        };
      }
      const minRequired = spec.minSelect ?? 1;
      if (current.includes(optionId)) {
        if (current.length <= minRequired) return prev;
        return {
          ...prev,
          selections: { ...prev.selections, [spec.id]: current.filter((x) => x !== optionId) },
        };
      }
      if (current.length >= spec.maxSelect) {
        return {
          ...prev,
          selections: { ...prev.selections, [spec.id]: [...current.slice(1), optionId] },
        };
      }
      return {
        ...prev,
        selections: { ...prev.selections, [spec.id]: [...current, optionId] },
      };
    });
  };

  const handleRandomizeBasics = () => {
    const names = catalog.randomNames;
    const nextName = names[Math.floor(Math.random() * names.length)];
    const genders: Array<WizardDraftState['gender']> = ['Male', 'Female', 'N/A'];
    const nextGender = genders[Math.floor(Math.random() * genders.length)];
    const nextVoice = catalog.voices[Math.floor(Math.random() * catalog.voices.length)].id;
    const ages =
      universeId === 'dxd'
        ? ['16', '17', '18']
        : universeId === 'misfit'
        ? ['15', '16', '2000 (Reincarnated)']
        : ['20', '24', '37 (Reincarnated)'];
    updateDraft({
      name: nextName,
      gender: nextGender,
      age: ages[Math.floor(Math.random() * ages.length)],
      voicePreset: nextVoice,
    });
  };

  const handleRandomizeCurrentStep = (spec: WizardSelectionStepSpec) => {
    const picked = randomizeWizardStepSelection(spec);
    setDraft((prev) => ({
      ...prev,
      selections: { ...prev.selections, [spec.id]: picked },
    }));
  };

  const handleAutoRollFullBuild = () => {
    const rolled = randomizeWizardDraft(universeId);
    setDraft(rolled);
  };

  const handleVoicePreview = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const voice = catalog.voices.find((v) => v.id === draft.voicePreset);
    const sample = new SpeechSynthesisUtterance(
      `I am ${draft.name || 'a traveler'}, stepping into ${universe.shortName}. ${voice?.tone ?? ''}`
    );
    sample.rate = draft.voicePreset === 'fiery' ? 1.12 : draft.voicePreset === 'regal' ? 0.94 : 1.0;
    window.speechSynthesis.speak(sample);
  };

  const handleGenerateBackstory = async () => {
    setIsDraftingBackstory(true);
    try {
      const summaryPairs = catalog.selectionSteps.map((spec) => {
        const ids = draft.selections[spec.id] ?? [];
        const names = spec.options.filter((o) => ids.includes(o.id)).map((o) => o.name);
        return `${spec.label}: ${names.join(', ') || spec.options[0]?.name}`;
      });
      const conceptPrompt = `${draft.name} (${draft.gender}, age ${draft.age}) in ${universe.name}. Build choices: ${summaryPairs.join(
        ' | '
      )}. Player guidance: ${draft.backstoryIdeas || 'dramatic canon-respecting anime opening'}`;

      const res = await fetch('/api/ai/character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          universeId,
          prompt: conceptPrompt,
          concept: conceptPrompt,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const generatedText = data.character?.backstory || data.backstory;
        if (generatedText) {
          updateDraft({ backstory: generatedText });
          return;
        }
      }
      updateDraft({
        backstory: `${draft.name} stepped into ${universe.name} as a ${previewChar.race} (${previewChar.bloodline}) shaped by ${previewChar.origin} and aligned with ${previewChar.faction}. ${
          draft.backstoryIdeas.trim() ? `${draft.backstoryIdeas.trim()} ` : ''
        }When ${previewChar.primaryPowerName} first resonated within their soul, quiet ripples swept across the major factions of ${universe.shortName}—heralding a wildcard no chronicle anticipated.`,
      });
    } finally {
      setIsDraftingBackstory(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateDraft({ portraitUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const renderSelectionStep = (spec: WizardSelectionStepSpec) => {
    const selectedIds = draft.selections[spec.id] ?? [spec.options[0]?.id];
    const selectedOptions = spec.options.filter((o) => selectedIds.includes(o.id));
    const distinctCategories = Array.from(new Set(spec.options.map((o) => o.category)));

    const q = searchQuery.trim().toLowerCase();
    const filtered = spec.options.filter((o) => {
      const catOk = activeCategory === 'ALL' || o.category === activeCategory;
      const queryOk =
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.summary.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        (o.tierBadge?.toLowerCase().includes(q) ?? false);
      return catOk && queryOk;
    });

    const grouped = new Map<string, WizardOption[]>();
    for (const opt of filtered) {
      grouped.set(opt.category, [...(grouped.get(opt.category) ?? []), opt]);
    }

    return (
      <div className="space-y-4">
        {/* Canon Step Header */}
        <div className="rounded-2xl border border-[#d4af37]/20 bg-[#0d0d13] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-[#d4af37]/35 bg-[#d4af37]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#f2d77e]">
                  Step {step} / {totalSteps}
                </span>
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#c9c2b2]">
                  {spec.canonTag}
                </span>
                <span className="text-[11px] font-medium text-[#8e887a] lb-tabular">
                  {spec.options.length} Canon Options
                </span>
              </div>
              <h2 className="font-display text-xl font-bold tracking-tight text-[#f7f4ec] sm:text-2xl">
                {spec.title}
              </h2>
              <p className="text-sm text-[#b7b0a0]">{spec.subtitle}</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-xl border border-[#d4af37]/30 bg-[#17130b] px-3 py-1.5 text-xs font-semibold text-[#f2d77e] lb-tabular">
                {selectedIds.length} / {spec.maxSelect} selected
              </span>
              <button
                type="button"
                onClick={() => handleRandomizeCurrentStep(spec)}
                aria-label={`Randomize ${spec.label}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#d4af37]/30 bg-[#14110b] px-3 text-xs font-semibold text-[#f2d77e] transition-colors hover:border-[#f2d77e]/60 hover:bg-[#1e190f]"
              >
                <Dice5 className="h-3.5 w-3.5" />
                <span>Roll</span>
              </button>
            </div>
          </div>

          {/* Active Selection Ribbon */}
          {selectedOptions.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/6 pt-3">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#8e887a]">
                Active:
              </span>
              {selectedOptions.map((sel) => (
                <span
                  key={sel.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/40 bg-[#1a150c] px-2.5 py-1 text-xs font-semibold text-[#f2d77e]"
                >
                  <Check className="h-3 w-3 text-[#d4af37]" />
                  <span>{sel.name}</span>
                  {sel.tierBadge && (
                    <span className="text-[10px] font-normal text-[#c9c2b2]">· {sel.tierBadge}</span>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Search + Category Filter Tabs */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search all ${spec.options.length} ${spec.label.toLowerCase()} options...`}
              aria-label={`Search ${spec.label} options`}
              className="h-10 w-full rounded-xl border border-[#d4af37]/20 bg-[#0e0e14] pl-10 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
            />
          </div>

          {distinctCategories.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveCategory('ALL')}
                className={cn(
                  'shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all',
                  activeCategory === 'ALL'
                    ? 'border-[#f2d77e] bg-[#d4af37]/20 text-[#f2d77e]'
                    : 'border-white/8 bg-[#0e0e14] text-[#9b9484] hover:border-[#d4af37]/30 hover:text-[#f7f4ec]'
                )}
              >
                All ({spec.options.length})
              </button>
              {distinctCategories.map((catName) => {
                const count = spec.options.filter((o) => o.category === catName).length;
                const isActive = activeCategory === catName;
                return (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => setActiveCategory(catName)}
                    className={cn(
                      'shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all',
                      isActive
                        ? 'border-[#f2d77e] bg-[#d4af37]/20 text-[#f2d77e]'
                        : 'border-white/8 bg-[#0e0e14] text-[#9b9484] hover:border-[#d4af37]/30 hover:text-[#f7f4ec]'
                    )}
                  >
                    {catName} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Categorized Option Cards */}
        {grouped.size === 0 ? (
          <div className="rounded-2xl border border-white/8 bg-[#0e0e14] p-8 text-center">
            <p className="text-sm text-[#b7b0a0]">No canon options matched &ldquo;{searchQuery}&rdquo;.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('ALL');
              }}
              className="mt-3 rounded-lg border border-[#d4af37]/35 bg-[#1a150c] px-3.5 py-1.5 text-xs font-semibold text-[#f2d77e]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {Array.from(grouped.entries()).map(([catName, items]) => {
              const collapseKey = `${spec.id}::${catName}`;
              const collapsed = Boolean(collapsedCategories[collapseKey]);
              return (
                <div
                  key={collapseKey}
                  className="overflow-hidden rounded-2xl border border-[#d4af37]/15 bg-[#0c0c12]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedCategories((prev) => ({
                        ...prev,
                        [collapseKey]: !prev[collapseKey],
                      }))
                    }
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#d4af37]/90 hover:bg-white/[0.02]"
                  >
                    <span>
                      {catName}{' '}
                      <span className="ml-1 font-mono text-[10px] text-[#8e887a]">({items.length})</span>
                    </span>
                    {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                  </button>
                  {!collapsed && (
                    <div className="grid gap-2.5 border-t border-white/6 p-3 sm:grid-cols-2">
                      {items.map((opt) => {
                        const active = selectedIds.includes(opt.id);
                        const bonusChips = formatOptionBonuses(opt);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleToggleOption(spec, opt.id)}
                            className={cn(
                              'group flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                              active
                                ? 'border-[#d4af37] bg-gradient-to-br from-[#1d170c] to-[#110f0c] shadow-[0_0_24px_rgba(212,175,55,0.14)]'
                                : 'border-white/8 bg-[#12121a] hover:border-[#d4af37]/40 hover:bg-[#171620]'
                            )}
                          >
                            <div className="flex w-full items-start justify-between gap-2">
                              <span className="text-sm font-semibold leading-snug text-[#f7f4ec]">
                                {opt.name}
                              </span>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {opt.tierBadge && (
                                  <span className="rounded border border-[#d4af37]/30 bg-[#d4af37]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#f2d77e]">
                                    {opt.tierBadge}
                                  </span>
                                )}
                                <span
                                  className={cn(
                                    'flex h-5 w-5 items-center justify-center rounded-full border transition-colors',
                                    active
                                      ? 'border-[#f2d77e] bg-[#d4af37] text-[#090806]'
                                      : 'border-white/25 group-hover:border-[#d4af37]/60'
                                  )}
                                >
                                  {active && <Check className="h-3 w-3 stroke-[3]" />}
                                </span>
                              </div>
                            </div>

                            <p className="mt-1.5 text-xs leading-relaxed text-[#b7b0a0]">{opt.summary}</p>

                            {/* Grants Callouts (Canon Ability / Starting Relic / Faction) */}
                            {(opt.grantAbility || opt.grantItem || opt.setFaction) && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {opt.grantAbility && (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-[#d4af37]/30 bg-[#d4af37]/10 px-2 py-0.5 text-[10px] font-semibold text-[#f2d77e]">
                                    <Swords className="h-2.5 w-2.5" />
                                    Ability: {opt.grantAbility.name}
                                  </span>
                                )}
                                {opt.grantItem && (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                                    <Package className="h-2.5 w-2.5" />
                                    Relic: {opt.grantItem.name}
                                  </span>
                                )}
                                {opt.setFaction && (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-[#dfd7c5]">
                                    <Crown className="h-2.5 w-2.5 text-[#d4af37]" />
                                    {opt.setFaction}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Stat & EP Bonus Strip */}
                            {bonusChips.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5 lb-tabular">
                                {bonusChips.map((chip) => (
                                  <span
                                    key={`${opt.id}_${chip.key}`}
                                    className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300"
                                  >
                                    {chip.label}
                                  </span>
                                ))}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const nextStepMeta = steps.find((s) => s.num === step + 1);
  const canProceed = step === 1 ? draft.name.trim().length >= 2 : true;
  const progressPct = Math.round((step / totalSteps) * 100);

  return (
    <div className="flex min-h-screen flex-col bg-[#060608] text-[#f7f4ec]">
      {/* Top Obsidian & Gold Header */}
      <header className="sticky top-0 z-30 border-b border-[#d4af37]/18 bg-[#060608]/95 px-4 py-2.5 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onCancel}
                aria-label="Back to world lobby"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/25 bg-white/[0.03] text-[#b7b0a0] transition-colors hover:border-[#d4af37]/60 hover:text-[#f2d77e]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="truncate font-display text-base font-bold tracking-tight text-[#f7f4ec] sm:text-lg">
                    {catalog.systemBannerTitle}
                  </h1>
                  <span className="shrink-0 rounded border border-[#d4af37]/30 bg-[#d4af37]/12 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#f2d77e]">
                    {totalSteps} Steps
                  </span>
                </div>
                <p className="hidden truncate text-xs text-[#9e9787] sm:block">
                  {universe.name} · {catalog.systemBannerSubtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleAutoRollFullBuild}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#d4af37]/30 bg-[#14110b] px-2.5 sm:px-3 text-xs font-semibold text-[#f2d77e] transition-colors hover:border-[#f2d77e]/60 hover:bg-[#1f190e]"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Auto-Roll</span>
              </button>
              <div className="hidden items-center gap-2.5 rounded-xl border border-[#d4af37]/25 bg-[#0f0f15] px-3 py-1.5 text-xs lg:flex lb-tabular">
                <span className="text-[#8e887a]">{catalog.powerMetricLabel}</span>
                <span className="font-bold text-[#f2d77e]">
                  {(previewChar.existencePoints ?? 2500).toLocaleString()}
                </span>
                <span className="h-3 w-px bg-white/10" />
                <span className="font-semibold text-emerald-400">HP {previewChar.resources[0]?.max}</span>
              </div>
            </div>
          </div>

          {/* Slim Gold Progress Bar */}
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#b8891d] via-[#d4af37] to-[#f2d77e] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 15-Step Anime-Specific Horizontal Stepper */}
          <nav
            ref={stepperNavRef}
            aria-label="Character creation steps"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
          >
            {steps.map((s) => {
              const active = s.num === step;
              const completed = s.num < step;
              return (
                <button
                  key={s.key}
                  ref={active ? activeStepBtnRef : undefined}
                  type="button"
                  onClick={() => navigateToStep(s.num)}
                  className={cn(
                    'inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-all',
                    active
                      ? 'border-[#f2d77e] bg-gradient-to-r from-[#d4af37] to-[#f2d77e] text-[#090806] shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                      : completed
                      ? 'border-[#d4af37]/30 bg-[#17140e] text-[#f7f4ec] hover:border-[#d4af37]/60'
                      : 'border-white/8 bg-[#0f0f15] text-[#8e887a] hover:border-[#d4af37]/30 hover:text-[#f7f4ec]'
                  )}
                >
                  {completed && (
                    <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#d4af37] text-[#090806]">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  )}
                  <span>
                    {s.num}. {s.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Step Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${universeId}-${step}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {/* STEP 1: BASICS */}
            {step === 1 && (
              <div className="mx-auto max-w-2xl space-y-6">
                <div className="rounded-2xl border border-[#d4af37]/20 bg-[#0d0d13] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="rounded-md border border-[#d4af37]/35 bg-[#d4af37]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#f2d77e]">
                        Step 1 / {totalSteps}
                      </span>
                      <h2 className="mt-2 font-display text-2xl font-bold text-[#f7f4ec]">
                        Identity &amp; Soul Vessel
                      </h2>
                      <p className="mt-1 text-sm text-[#b7b0a0]">
                        Define your core identity before walking through all {catalog.selectionSteps.length} canon
                        systems of {universe.shortName}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRandomizeBasics}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#d4af37]/30 bg-[#14110b] px-3.5 text-xs font-semibold text-[#f2d77e] transition-colors hover:border-[#f2d77e]/60 hover:bg-[#1e190f]"
                    >
                      <Dice5 className="h-3.5 w-3.5" />
                      Randomize Basics
                    </button>
                  </div>

                  {/* Quick Canon Roadmap Preview */}
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/6 pt-4">
                    {catalog.selectionSteps.map((spec, idx) => (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => navigateToStep(idx + 2)}
                        className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#c9c2b2] transition-colors hover:border-[#d4af37]/40 hover:text-[#f2d77e]"
                      >
                        {idx + 2}. {spec.label}{' '}
                        <span className="font-mono text-[10px] text-[#8e887a]">({spec.options.length})</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2 sm:col-span-2">
                    <label htmlFor="char-name-input" className="block text-sm font-medium text-[#e4decb]">
                      Character Name
                    </label>
                    <input
                      id="char-name-input"
                      type="text"
                      value={draft.name}
                      onChange={(e) => updateDraft({ name: e.target.value })}
                      placeholder="Enter character name"
                      className="h-12 w-full rounded-xl border border-[#d4af37]/20 bg-[#0f0f15] px-4 text-base text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37] focus:outline-none"
                    />
                    {draft.name.trim().length < 2 && (
                      <p className="text-xs text-rose-400">Name must be at least 2 characters.</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="char-age-input" className="block text-sm font-medium text-[#e4decb]">
                      Age / Vessel
                    </label>
                    <input
                      id="char-age-input"
                      type="text"
                      value={draft.age}
                      onChange={(e) => updateDraft({ age: e.target.value })}
                      placeholder="e.g. 17"
                      className="h-12 w-full rounded-xl border border-[#d4af37]/20 bg-[#0f0f15] px-4 text-base text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-medium text-[#e4decb]">Gender</span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['Male', 'Female', 'N/A'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => updateDraft({ gender: g })}
                        className={cn(
                          'h-12 rounded-2xl border text-sm font-semibold transition-all',
                          draft.gender === g
                            ? 'border-[#f2d77e] bg-gradient-to-r from-[#d4af37] to-[#f2d77e] text-[#090806]'
                            : 'border-white/10 bg-[#121218] text-[#c9c2b2] hover:border-[#d4af37]/35 hover:text-[#f7f4ec]'
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="char-voice-select" className="block text-sm font-medium text-[#e4decb]">
                    Voice &amp; Cadence
                  </label>
                  <p className="text-xs text-[#8e887a]">
                    Pick how your character sounds in dialogue and narration across {universe.shortName}.
                  </p>
                  <select
                    id="char-voice-select"
                    value={draft.voicePreset}
                    onChange={(e) => updateDraft({ voicePreset: e.target.value })}
                    className="h-12 w-full rounded-xl border border-[#d4af37]/20 bg-[#0f0f15] px-4 text-sm text-[#f7f4ec] focus:border-[#d4af37] focus:outline-none"
                  >
                    {catalog.voices.map((v) => (
                      <option key={v.id} value={v.id} className="bg-[#0d0d12]">
                        {v.label} — {v.tone}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleVoicePreview}
                    className="mt-1 inline-flex h-10 items-center gap-2 rounded-full border border-[#d4af37]/25 bg-[#121218] px-4 text-xs font-semibold text-[#f7f4ec] transition-colors hover:border-[#d4af37]/55 hover:text-[#f2d77e]"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#f2d77e]" />
                    Play Preview
                  </button>
                </div>
              </div>
            )}

            {/* STEPS 2–12: ANIME-SPECIFIC CANON SELECTION STEPS */}
            {currentSpec && renderSelectionStep(currentSpec)}

            {/* STEP 13: BACKSTORY */}
            {step === backstoryStepNum && (
              <div className="mx-auto max-w-2xl space-y-5">
                <div className="rounded-2xl border border-[#d4af37]/20 bg-[#0d0d13] p-5">
                  <span className="rounded-md border border-[#d4af37]/35 bg-[#d4af37]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#f2d77e]">
                    Step {backstoryStepNum} / {totalSteps}
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[#f7f4ec]">
                    Canon Chronicle &amp; Backstory
                  </h2>
                  <p className="mt-1 text-sm text-[#b7b0a0]">
                    Weave all 11 of your {universe.shortName} choices into a living backstory—or generate a lore-accurate
                    draft automatically.
                  </p>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#d4af37]/20 bg-[#0f0f15] p-4">
                  <textarea
                    rows={3}
                    value={draft.backstoryIdeas}
                    onChange={(e) => updateDraft({ backstoryIdeas: e.target.value })}
                    placeholder="Keywords or story hooks to guide generation (e.g., 'secretly remembers a previous timeline and owes a blood debt')..."
                    aria-label="Backstory generation ideas"
                    className="w-full resize-none bg-transparent text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isDraftingBackstory}
                    onClick={handleGenerateBackstory}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#d4af37]/35 bg-[#1a150c] px-4 text-xs font-semibold text-[#f2d77e] transition-colors hover:bg-[#261f11] disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#f2d77e]" />
                    {isDraftingBackstory ? 'Weaving Chronicle...' : 'Generate Canon Backstory'}
                  </button>
                </div>

                <div className="space-y-2">
                  <label htmlFor="char-backstory-input" className="block text-base font-semibold text-[#f7f4ec]">
                    Backstory
                  </label>
                  <p className="text-xs text-[#8e887a]">
                    Leave blank to use an automatic summary of your 11 canon selections, or write your own.
                  </p>
                  <textarea
                    id="char-backstory-input"
                    rows={7}
                    value={draft.backstory}
                    onChange={(e) => updateDraft({ backstory: e.target.value })}
                    placeholder="Who is your character, and what fate awaits them in this anime timeline?"
                    className="w-full rounded-2xl border border-[#d4af37]/20 bg-[#0f0f15] p-4 text-sm leading-relaxed text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 14: PORTRAIT */}
            {step === portraitStepNum && (
              <div className="mx-auto max-w-4xl space-y-6">
                <div>
                  <span className="rounded-md border border-[#d4af37]/35 bg-[#d4af37]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#f2d77e]">
                    Step {portraitStepNum} / {totalSteps}
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[#f7f4ec]">Character Portrait</h2>
                  <p className="mt-1 text-sm text-[#b7b0a0]">
                    Select bespoke artwork, choose an official {universe.shortName} anime cast look, or upload your own
                    portrait.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {catalog.portraits.map((pt) => {
                    const selected = draft.portraitUrl === pt.src;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => updateDraft({ portraitUrl: pt.src })}
                        className={cn(
                          'group overflow-hidden rounded-2xl border text-left transition-all',
                          selected
                            ? 'border-[#f2d77e] ring-2 ring-[#d4af37]/40'
                            : 'border-white/10 hover:border-[#d4af37]/40'
                        )}
                      >
                        <div className="relative h-60 w-full bg-[#0a0a0f]">
                          <Image
                            src={pt.src}
                            alt={pt.label}
                            fill
                            sizes="280px"
                            referrerPolicy="no-referrer"
                            className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="bg-[#0f0f15] p-3">
                          <div className="text-sm font-semibold text-[#f7f4ec]">{pt.label}</div>
                          <div className="mt-0.5 text-[11px] text-[#8e887a]">{pt.subtitle}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {officialCastPortraits.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-[#d4af37]/85">
                      Official {universe.shortName} Cast Inspiration
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {officialCastPortraits.map((pt) => {
                        const selected = draft.portraitUrl === pt.src;
                        return (
                          <button
                            key={pt.id}
                            type="button"
                            onClick={() => updateDraft({ portraitUrl: pt.src })}
                            className={cn(
                              'group overflow-hidden rounded-xl border text-left transition-all',
                              selected
                                ? 'border-[#f2d77e] ring-2 ring-[#d4af37]/40'
                                : 'border-white/10 hover:border-[#d4af37]/40'
                            )}
                          >
                            <div className="relative h-44 w-full bg-[#0a0a0f]">
                              <Image
                                src={pt.src}
                                alt={pt.label}
                                fill
                                sizes="200px"
                                referrerPolicy="no-referrer"
                                className="object-cover object-top"
                              />
                            </div>
                            <div className="bg-[#0f0f15] p-2.5">
                              <div className="truncate text-xs font-semibold text-[#f7f4ec]">{pt.label}</div>
                              <div className="truncate text-[10px] text-[#8e887a]">{pt.subtitle}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#d4af37]/30 bg-[#0f0f15] py-4 text-sm font-medium text-[#c9c2b2] transition-colors hover:border-[#f2d77e]/60 hover:text-[#f2d77e]">
                  <Upload className="h-4 w-4 text-[#f2d77e]" />
                  <span>Upload custom portrait image</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            )}

            {/* STEP 15: REVIEW & AWAKENING */}
            {step === reviewStepNum && (
              <div className="mx-auto max-w-3xl space-y-5">
                <div className="overflow-hidden rounded-2xl border border-[#d4af37]/28 bg-[#0f0f15] sm:flex">
                  <div className="relative h-64 shrink-0 bg-[#0a0a0f] sm:h-auto sm:w-52">
                    <Image
                      src={draft.portraitUrl || catalog.defaultPortrait}
                      alt={previewChar.name}
                      fill
                      sizes="240px"
                      referrerPolicy="no-referrer"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 space-y-4 p-5">
                    <div>
                      <span className="rounded-md border border-[#d4af37]/35 bg-[#d4af37]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#f2d77e]">
                        Final Manifest · Step {reviewStepNum} / {totalSteps}
                      </span>
                      <h2 className="mt-2 font-display text-2xl font-bold text-[#f7f4ec]">{previewChar.name}</h2>
                      <p className="mt-0.5 text-xs font-medium text-[#f2d77e]">
                        {previewChar.race} · {previewChar.bloodline} · {previewChar.faction}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 lb-tabular">
                      <div className="rounded-xl border border-white/8 bg-[#14141c] p-3">
                        <div className="text-[10px] uppercase text-[#8e887a]">Health</div>
                        <div className="text-lg font-bold text-emerald-400">{previewChar.resources[0]?.max}</div>
                      </div>
                      <div className="rounded-xl border border-white/8 bg-[#14141c] p-3">
                        <div className="text-[10px] uppercase text-[#8e887a]">{universe.primaryResourceName}</div>
                        <div className="text-lg font-bold text-[#f2d77e]">{previewChar.resources[1]?.max}</div>
                      </div>
                      <div className="rounded-xl border border-white/8 bg-[#14141c] p-3">
                        <div className="text-[10px] uppercase text-[#8e887a]">{catalog.powerMetricLabel}</div>
                        <div className="text-lg font-bold text-[#d4af37]">
                          {(previewChar.existencePoints ?? 2500).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs lb-tabular">
                      {(['strength', 'agility', 'endurance', 'intelligence', 'magicPower', 'charisma'] as const).map(
                        (k) => (
                          <div key={k} className="flex justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5">
                            <span className="text-[#8e887a]">{ATTRIBUTE_LABELS[k].slice(0, 3).toUpperCase()}</span>
                            <span className="font-bold text-[#f7f4ec]">{previewChar.baseAttributes[k]}</span>
                          </div>
                        )
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/30 bg-[#1a150c] px-2.5 py-1 font-semibold text-[#f2d77e]">
                        <Swords className="h-3 w-3" />
                        Signature: {previewChar.primaryPowerName}
                      </span>
                      {previewChar.inventory[0] && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 font-semibold text-amber-200">
                          <Package className="h-3 w-3" />
                          Equipped: {previewChar.inventory[0].name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Complete 12-Row Editable Summary of Every Step */}
                <div className="divide-y divide-white/6 rounded-2xl border border-[#d4af37]/18 bg-[#0f0f15]">
                  <div className="flex items-center justify-between px-4 py-3 text-sm">
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-[#8e887a]">1. Basics</span>
                      <span className="font-medium text-[#f7f4ec]">
                        {draft.name} · {draft.gender} · Age {draft.age}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateToStep(1)}
                      aria-label="Edit Basics"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4af37]/20 bg-white/5 text-[#b7b0a0] hover:border-[#d4af37]/50 hover:text-[#f2d77e]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {catalog.selectionSteps.map((spec, idx) => {
                    const stepNum = idx + 2;
                    const ids = draft.selections[spec.id] ?? [];
                    const pickedNames = spec.options
                      .filter((o) => ids.includes(o.id))
                      .map((o) => o.name)
                      .join(', ');
                    return (
                      <div key={spec.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                        <div className="min-w-0">
                          <span className="block text-[11px] uppercase tracking-wider text-[#8e887a]">
                            {stepNum}. {spec.label}{' '}
                            <span className="text-[#d4af37]/75">· {spec.canonTag}</span>
                          </span>
                          <span className="block truncate font-medium text-[#f7f4ec]">
                            {pickedNames || spec.options[0]?.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateToStep(stepNum)}
                          aria-label={`Edit ${spec.label}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#d4af37]/20 bg-white/5 text-[#b7b0a0] hover:border-[#d4af37]/50 hover:text-[#f2d77e]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Sticky Bottom Bar */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-[#d4af37]/15 bg-[#060608]/95 px-4 py-3.5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <button
            type="button"
            onClick={() => (step === 1 ? onCancel() : navigateToStep(step - 1))}
            className="h-12 flex-1 rounded-2xl border border-white/12 bg-[#14141c] text-sm font-semibold text-[#f7f4ec] transition-colors hover:border-[#d4af37]/35 hover:bg-[#1a1a24]"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>

          {step < reviewStepNum ? (
            <button
              type="button"
              disabled={!canProceed}
              onClick={() => navigateToStep(step + 1)}
              className="lb-gold-btn h-12 flex-1 rounded-2xl text-sm disabled:opacity-45"
            >
              Next: {nextStepMeta?.label} ({step + 1}/{totalSteps})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete(previewChar)}
              className="lb-gold-btn h-12 flex-1 rounded-2xl text-sm"
            >
              Create &amp; Enter {universe.shortName}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
