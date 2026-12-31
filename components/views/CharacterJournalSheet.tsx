'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Coins,
  Download,
  GitBranch,
  Heart,
  MapPin,
  Package,
  Pin,
  Plus,
  Save,
  Search,
  Shield,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  Ability,
  Campaign,
  InventoryItem,
  LevelUpChoice,
  NpcProfile,
  TraitCategory,
} from '@/lib/types';
import { getUniverse } from '@/lib/universes';
import { getUniverseLorebook } from '@/lib/universes/lorebook-db';
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS, computeEffectiveAttributes } from '@/lib/engines/character-engine';
import { generateLevelUpChoices } from '@/lib/engines/progression-engine';
import {
  NPC_RANK_ORDER,
  getEffectiveNpcRank,
  getNpcKindLabel,
  getNpcRankMeta,
  groupNpcsByRank,
  resolveCampaignNpcs,
} from '@/lib/engines/npc-rank-engine';
import { CharacterPortrait } from '@/components/ui/CharacterPortrait';
import { cn } from '@/lib/utils';

type TopMode = 'character' | 'journal';
type CharacterSubTab = 'stats' | 'inventory' | 'skills' | 'traits' | 'abilities';
type JournalSubTab = 'quests' | 'timeline' | 'world';
type WorldIndexSection = 'index' | 'lorebook' | 'characters' | 'regions' | 'factions' | 'memories';

interface CharacterJournalSheetProps {
  campaign: Campaign;
  initialMode: TopMode;
  onClose: () => void;
  onClaimLevelUp: (choice: LevelUpChoice) => void;
  onToggleEquip: (itemId: string) => void;
  onUseItem: (item: InventoryItem) => void;
  onPracticeSkill: (skillId: string) => void;
  onUnlockTrait: (traitId: string) => void;
  onLearnAbility: (abilityId: string) => void;
  onUseAbility: (ability: Ability) => void;
  onToggleQuestObjective: (questId: string, objectiveId: string) => void;
  onSaveCheckpoint: (name: string, note: string) => void;
  onRestoreCheckpoint: (checkpointId: string) => void;
  onSwitchBranch: (branchId: string) => void;
  onExportMarkdown: () => void;
  onAddMemoryNote: (title: string, summary: string) => void;
  onToggleMemoryPin: (memoryId: string) => void;
  onInviteNpcToScene: (npcId: string) => void;
  onTravelToLocation: (locationId: string) => void;
}

export function CharacterJournalSheet({
  campaign,
  initialMode,
  onClose,
  onClaimLevelUp,
  onToggleEquip,
  onUseItem,
  onPracticeSkill,
  onUnlockTrait,
  onLearnAbility,
  onUseAbility,
  onToggleQuestObjective,
  onSaveCheckpoint,
  onRestoreCheckpoint,
  onSwitchBranch,
  onExportMarkdown,
  onAddMemoryNote,
  onToggleMemoryPin,
  onInviteNpcToScene,
  onTravelToLocation,
}: CharacterJournalSheetProps) {
  const universe = getUniverse(campaign.universeId);
  const lorebookEntries = useMemo(() => getUniverseLorebook(campaign.universeId), [campaign.universeId]);

  const [topMode, setTopMode] = useState<TopMode>(initialMode);
  const [charTab, setCharTab] = useState<CharacterSubTab>('stats');
  const [journalTab, setJournalTab] = useState<JournalSubTab>('world');
  const [worldSection, setWorldSection] = useState<WorldIndexSection>('index');

  const [levelUpOpen, setLevelUpOpen] = useState(false);
  const [unlockTraitsOpen, setUnlockTraitsOpen] = useState(false);
  const [learnAbilitiesOpen, setLearnAbilitiesOpen] = useState(false);
  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState<string>('All');
  const [invEquippedOnly, setInvEquippedOnly] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');
  const [traitSearch, setTraitSearch] = useState('');
  const [abilitySearch, setAbilitySearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [npcSearch, setNpcSearch] = useState('');
  const [npcFactionFilter, setNpcFactionFilter] = useState('All');
  const [npcRankFilter, setNpcRankFilter] = useState('All');
  const [selectedNpc, setSelectedNpc] = useState<NpcProfile | null>(null);
  const [loreSearch, setLoreSearch] = useState('');
  const [loreCategoryFilter, setLoreCategoryFilter] = useState<string>('All');
  const [checkpointName, setCheckpointName] = useState('');
  const [memoryTitle, setMemoryTitle] = useState('');
  const [memorySummary, setMemorySummary] = useState('');

  const char = campaign.character;
  const effectiveAttrs = useMemo(() => computeEffectiveAttributes(char), [char]);
  const levelUpChoices = useMemo(() => generateLevelUpChoices(char), [char]);
  const pendingLevelUps = char.levelUpChoicesPending ?? 0;
  const xpThreshold = char.xpToNextLevel ?? 250;
  const xpPct = Math.min(100, Math.round((char.xp / Math.max(1, xpThreshold)) * 100));

  const filteredItems = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return char.inventory.filter((item) => {
      if (invEquippedOnly && !item.equipped) return false;
      if (invCategory !== 'All' && item.category !== invCategory) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [char.inventory, invSearch, invCategory, invEquippedOnly]);

  const groupedSkills = useMemo(() => {
    const q = skillSearch.trim().toLowerCase();
    const groups = new Map<string, typeof char.skills>();
    for (const sk of char.skills) {
      if (q && !sk.name.toLowerCase().includes(q) && !sk.category.toLowerCase().includes(q)) continue;
      const key = sk.category.toUpperCase();
      groups.set(key, [...(groups.get(key) ?? []), sk]);
    }
    return Array.from(groups.entries());
  }, [char, skillSearch]);

  const groupedTraits = useMemo(() => {
    const q = traitSearch.trim().toLowerCase();
    const list = char.traits ?? [];
    const groups = new Map<TraitCategory, typeof list>();
    for (const tr of list) {
      if (q && !tr.name.toLowerCase().includes(q) && !tr.description.toLowerCase().includes(q)) continue;
      groups.set(tr.category, [...(groups.get(tr.category) ?? []), tr]);
    }
    return Array.from(groups.entries());
  }, [char.traits, traitSearch]);

  const filteredAbilities = useMemo(() => {
    const q = abilitySearch.trim().toLowerCase();
    return char.abilities.filter(
      (ab) => !q || ab.name.toLowerCase().includes(q) || ab.description.toLowerCase().includes(q)
    );
  }, [char.abilities, abilitySearch]);

  const allCampaignNpcs = useMemo(() => resolveCampaignNpcs(campaign), [campaign]);

  const npcFactions = useMemo(() => {
    const set = new Set<string>();
    allCampaignNpcs.forEach((n) => set.add(n.faction));
    return ['All', ...Array.from(set).sort()];
  }, [allCampaignNpcs]);

  const filteredNpcs = useMemo(() => {
    const q = npcSearch.trim().toLowerCase();
    return allCampaignNpcs.filter((npc) => {
      if (npcFactionFilter !== 'All' && npc.faction !== npcFactionFilter) return false;
      const rank = getEffectiveNpcRank(npc, campaign.npcRankOverrides);
      if (npcRankFilter !== 'All' && rank !== npcRankFilter) return false;
      if (!q) return true;
      return (
        npc.name.toLowerCase().includes(q) ||
        npc.title.toLowerCase().includes(q) ||
        npc.race.toLowerCase().includes(q) ||
        npc.faction.toLowerCase().includes(q) ||
        rank.toLowerCase() === q
      );
    });
  }, [allCampaignNpcs, npcSearch, npcFactionFilter, npcRankFilter, campaign.npcRankOverrides]);

  const groupedNpcsByRank = useMemo(
    () => groupNpcsByRank(filteredNpcs, campaign.npcRankOverrides),
    [filteredNpcs, campaign.npcRankOverrides]
  );

  const loreCategories = useMemo(() => {
    const set = new Set<string>();
    lorebookEntries.forEach((e) => set.add(e.category));
    return ['All', ...Array.from(set)];
  }, [lorebookEntries]);

  const filteredLorebook = useMemo(() => {
    const q = loreSearch.trim().toLowerCase();
    return lorebookEntries.filter((entry) => {
      if (loreCategoryFilter !== 'All' && entry.category !== loreCategoryFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        entry.seasonOrArc.toLowerCase().includes(q) ||
        entry.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [lorebookEntries, loreSearch, loreCategoryFilter]);

  const activeMemories = useMemo(
    () => campaign.memories.filter((m) => m.branchId === campaign.activeBranchId && !m.invalidated),
    [campaign.memories, campaign.activeBranchId]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Character and Journal Sheet"
    >
      <motion.div
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-full w-full max-w-2xl flex-col border-l border-[#d4af37]/20 bg-[#08080c] text-[#f7f4ec] shadow-2xl"
      >
        {/* Top Segmented Toggle: Character | Journal */}
        <div className="flex items-center gap-3 border-b border-[#d4af37]/15 bg-[#0a0a0f]/95 px-4 py-3.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close character and journal sheet"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/20 bg-white/[0.03] text-[#b7b0a0] transition-colors hover:border-[#d4af37]/50 hover:text-[#f2d77e]"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="grid flex-1 max-w-xs grid-cols-2 rounded-xl border border-[#d4af37]/18 bg-[#101016] p-1">
            <button
              type="button"
              onClick={() => setTopMode('character')}
              className={cn(
                'rounded-lg py-1.5 text-sm font-semibold transition-all',
                topMode === 'character'
                  ? 'bg-gradient-to-r from-[#d4af37]/25 to-[#f2d77e]/15 text-[#f2d77e] ring-1 ring-[#d4af37]/40'
                  : 'text-[#8e887a] hover:text-[#f7f4ec]'
              )}
            >
              Character
            </button>
            <button
              type="button"
              onClick={() => setTopMode('journal')}
              className={cn(
                'rounded-lg py-1.5 text-sm font-semibold transition-all',
                topMode === 'journal'
                  ? 'bg-gradient-to-r from-[#d4af37]/25 to-[#f2d77e]/15 text-[#f2d77e] ring-1 ring-[#d4af37]/40'
                  : 'text-[#8e887a] hover:text-[#f7f4ec]'
              )}
            >
              Journal
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        {topMode === 'character' ? (
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#d4af37]/12 bg-[#0b0b10] px-4 no-scrollbar">
            {(
              [
                { id: 'stats', label: 'Stats' },
                { id: 'inventory', label: 'Inventory' },
                { id: 'skills', label: 'Skills' },
                { id: 'traits', label: 'Traits' },
                { id: 'abilities', label: 'Abilities' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCharTab(tab.id)}
                className={cn(
                  'relative whitespace-nowrap px-3.5 py-3 text-sm font-medium transition-colors',
                  charTab === tab.id ? 'text-[#f2d77e]' : 'text-[#8e887a] hover:text-[#f7f4ec]'
                )}
              >
                {tab.label}
                {charTab === tab.id && (
                  <motion.span
                    layoutId="char-subtab-underline"
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#b89226] via-[#f2d77e] to-[#d4af37]"
                  />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#d4af37]/12 bg-[#0b0b10] px-4 no-scrollbar">
            {(
              [
                { id: 'quests', label: 'Quests' },
                { id: 'timeline', label: 'Timeline' },
                { id: 'world', label: 'World & Lore' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setJournalTab(tab.id);
                  if (tab.id === 'world') setWorldSection('index');
                }}
                className={cn(
                  'relative whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors',
                  journalTab === tab.id ? 'text-[#f2d77e]' : 'text-[#8e887a] hover:text-[#f7f4ec]'
                )}
              >
                {tab.label}
                {journalTab === tab.id && (
                  <motion.span
                    layoutId="journal-subtab-underline"
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#b89226] via-[#f2d77e] to-[#d4af37]"
                  />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* ================= CHARACTER -> STATS ================= */}
          {topMode === 'character' && charTab === 'stats' && (
            <div className="space-y-5">
              {/* Hero Anime Portrait Card */}
              <div className="overflow-hidden rounded-2xl border border-[#d4af37]/20 bg-[#0f0f15]">
                <CharacterPortrait
                  name={char.name}
                  monogram={char.monogram}
                  accentHex={char.accentHex}
                  portraitUrl={char.portraitUrl}
                  subtitle={`${char.title} · ${char.race}`}
                  size="hero"
                  showScrimName
                  className="h-64 rounded-none border-0"
                />
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#f2d77e] lb-tabular">Level {char.level}</span>
                    <span className="text-[#b7b0a0] lb-tabular">
                      {char.xp} / {xpThreshold} XP · EP {(char.existencePoints ?? 4200).toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-[#b58c24] via-[#d4af37] to-[#f2d77e] transition-all"
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Level Up Choices Available Banner */}
              {pendingLevelUps > 0 && (
                <button
                  type="button"
                  onClick={() => setLevelUpOpen((v) => !v)}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#d4af37]/45 bg-gradient-to-r from-[#1d180e] to-[#121016] px-4 py-3.5 text-left transition-all hover:border-[#f2d77e]/65"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4af37]/20 text-[#f2d77e]">
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#f7f4ec]">Level Up Choices Available</div>
                      <div className="text-xs text-[#b7b0a0]">Select a permanent breakthrough for {char.name}</div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-md bg-[#d4af37] px-2 py-0.5 text-[11px] font-bold text-[#090806] lb-tabular">
                      {pendingLevelUps} READY
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#f2d77e]" />
                  </div>
                </button>
              )}

              {levelUpOpen && pendingLevelUps > 0 && (
                <div className="space-y-2.5 rounded-2xl border border-[#d4af37]/25 bg-[#101016] p-4">
                  <div className="text-xs font-semibold uppercase tracking-widest text-[#d4af37]">
                    Choose 1 Breakthrough
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {levelUpChoices.map((choice) => (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => {
                          onClaimLevelUp(choice);
                          if (pendingLevelUps <= 1) setLevelUpOpen(false);
                        }}
                        className="flex flex-col items-start rounded-xl border border-white/10 bg-[#15151d] p-3.5 text-left transition-colors hover:border-[#d4af37]/60 hover:bg-[#1b1915]"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#f7f4ec]">{choice.title}</span>
                          <span className="whitespace-nowrap rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                            {choice.badge}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#b7b0a0]">{choice.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Resources */}
              <div className="space-y-3 rounded-2xl border border-[#d4af37]/15 bg-[#0f0f15] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[#b7b0a0]">Resources</div>
                {char.resources.map((res) => {
                  const pct = Math.min(100, Math.round((res.current / Math.max(1, res.max)) * 100));
                  return (
                    <div key={res.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-medium text-[#f7f4ec]/90">
                          {res.key === 'hp' ? (
                            <Heart className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Zap className="h-3.5 w-3.5 text-[#f2d77e]" />
                          )}
                          {res.label}
                        </span>
                        <span className="font-semibold text-[#f7f4ec] lb-tabular">
                          {res.current} / {res.max}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${pct}%`,
                            background:
                              res.key === 'hp'
                                ? 'linear-gradient(90deg, #10b981, #34d399)'
                                : 'linear-gradient(90deg, #b58c24, #d4af37, #f2d77e)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 2-Column Attributes Grid */}
              <div className="rounded-2xl border border-[#d4af37]/15 bg-[#0f0f15] p-4">
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[#b7b0a0]">
                  Attributes
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {ATTRIBUTE_KEYS.map((key) => {
                    const base = char.baseAttributes[key];
                    const eff = effectiveAttrs[key];
                    const bonus = eff - base;
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#14141c] px-3.5 py-2.5"
                      >
                        <span className="text-xs text-[#b7b0a0]">{ATTRIBUTE_LABELS[key]}</span>
                        <div className="flex items-center gap-1.5 lb-tabular">
                          <span className="text-sm font-bold text-[#f7f4ec]">{eff}</span>
                          {bonus > 0 && (
                            <span className="text-[11px] font-semibold text-emerald-400">+{bonus}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Background Prose */}
              <div className="space-y-2 rounded-2xl border border-[#d4af37]/15 bg-[#0f0f15] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[#b7b0a0]">Background</div>
                <p className="text-sm leading-relaxed text-[#f7f4ec]/85">{char.backstory}</p>
                <div className="flex flex-wrap gap-2 pt-2 text-xs text-[#b7b0a0]">
                  <span className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1">
                    Origin: {char.origin}
                  </span>
                  <span className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1">
                    Faction: {char.faction}
                  </span>
                  <span className="rounded-lg border border-[#d4af37]/25 bg-[#d4af37]/10 px-2.5 py-1 text-[#f2d77e]">
                    Signature: {char.primaryPowerName}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ================= CHARACTER -> INVENTORY ================= */}
          {topMode === 'character' && charTab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Search inventory..."
                    aria-label="Search inventory"
                    className="h-10 w-full rounded-xl border border-[#d4af37]/18 bg-[#101016] pl-9 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-2 text-xs font-semibold text-[#f2d77e] lb-tabular">
                  <Coins className="h-3.5 w-3.5" />
                  {char.currency} {char.currencyLabel}
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {['All', 'Weapon', 'Armor', 'Accessory', 'Consumable', 'Artifact'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setInvCategory(cat)}
                    className={cn(
                      'whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                      invCategory === cat
                        ? 'border-[#d4af37]/55 bg-[#d4af37]/15 text-[#f2d77e]'
                        : 'border-white/10 bg-[#101016] text-[#9c9689] hover:text-[#f7f4ec]'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 rounded-xl border border-[#d4af37]/15 bg-[#101016] p-1">
                <button
                  type="button"
                  onClick={() => setInvEquippedOnly(false)}
                  className={cn(
                    'rounded-lg py-1.5 text-xs font-semibold transition-colors',
                    !invEquippedOnly ? 'bg-[#1c1a15] text-[#f2d77e]' : 'text-[#8e887a] hover:text-[#f7f4ec]'
                  )}
                >
                  All Inventory ({char.inventory.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInvEquippedOnly(true)}
                  className={cn(
                    'rounded-lg py-1.5 text-xs font-semibold transition-colors',
                    invEquippedOnly ? 'bg-[#1c1a15] text-[#f2d77e]' : 'text-[#8e887a] hover:text-[#f7f4ec]'
                  )}
                >
                  Equipped ({char.inventory.filter((i) => i.equipped).length})
                </button>
              </div>

              <div className="space-y-2">
                {filteredItems.map((item) => {
                  const open = expandedId === item.id;
                  const bonusText = item.statBonuses
                    ? Object.entries(item.statBonuses)
                        .map(([k, v]) => `${ATTRIBUTE_LABELS[k as keyof typeof ATTRIBUTE_LABELS] ?? k} (+${v})`)
                        .join(' · ')
                    : item.effectText;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'overflow-hidden rounded-xl border bg-[#0f0f15] transition-colors',
                        item.equipped ? 'border-[#d4af37]/45' : 'border-white/8'
                      )}
                    >
                      <div className="flex items-center justify-between gap-3 p-3.5">
                        <button
                          type="button"
                          onClick={() => setExpandedId(open ? null : item.id)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#d4af37]/15 bg-[#d4af37]/8 text-[#f2d77e]">
                            <Package className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-semibold text-[#f7f4ec]">
                                {item.name}
                                {item.quantity > 1 ? ` ×${item.quantity}` : ''}
                              </span>
                              <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#b7b0a0]">
                                {item.rarity}
                              </span>
                            </div>
                            {bonusText && (
                              <div className="mt-0.5 truncate text-xs font-medium text-emerald-400">
                                {bonusText}
                              </div>
                            )}
                          </div>
                        </button>
                        {item.category === 'Consumable' ? (
                          <button
                            type="button"
                            onClick={() => onUseItem(item)}
                            className="lb-gold-btn shrink-0 rounded-lg px-3 py-1.5 text-xs"
                          >
                            Use
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleEquip(item.id)}
                            className={cn(
                              'shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                              item.equipped
                                ? 'border-[#d4af37]/50 bg-[#d4af37]/15 text-[#f2d77e]'
                                : 'border-white/12 bg-white/5 text-[#f7f4ec]/80 hover:border-[#d4af37]/35 hover:text-[#f2d77e]'
                            )}
                          >
                            {item.equipped ? 'Equipped' : 'Equip'}
                          </button>
                        )}
                      </div>
                      {open && (
                        <div className="border-t border-white/6 bg-black/30 px-4 py-3 text-xs leading-relaxed text-[#b7b0a0]">
                          {item.description}
                        </div>
                      )}
                    </div>
                  );
                })}
                {filteredItems.length === 0 && (
                  <div className="rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-[#7f796c]">
                    No matching items found.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= CHARACTER -> SKILLS ================= */}
          {topMode === 'character' && charTab === 'skills' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
                <input
                  type="text"
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  placeholder="Search skills..."
                  aria-label="Search skills"
                  className="h-10 w-full rounded-xl border border-[#d4af37]/18 bg-[#101016] pl-9 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
                />
              </div>

              {groupedSkills.map(([category, skills]) => (
                <div key={category} className="space-y-2">
                  <div className="px-1 text-[11px] font-bold uppercase tracking-widest text-[#d4af37]/80">
                    {category}
                  </div>
                  {skills.map((sk) => {
                    const pct = Math.min(100, Math.round((sk.xp / Math.max(1, sk.xpToNext)) * 100));
                    const open = expandedId === sk.id;
                    return (
                      <div key={sk.id} className="rounded-xl border border-white/8 bg-[#0f0f15] p-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setExpandedId(open ? null : sk.id)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-semibold text-[#f7f4ec]">{sk.name}</span>
                              <span className="rounded border border-[#d4af37]/20 bg-[#d4af37]/10 px-1.5 py-0.5 text-[10px] text-[#f2d77e]">
                                {sk.rank}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center gap-2.5">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                                <div
                                  className="h-full bg-gradient-to-r from-[#b58c24] to-[#f2d77e]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="shrink-0 text-[11px] text-[#8e887a] lb-tabular">
                                {sk.xp} / {sk.xpToNext} XP
                              </span>
                            </div>
                          </button>
                          <div className="flex shrink-0 items-center gap-2">
                            <div className="text-right">
                              <div className="text-[9px] uppercase tracking-wider text-[#8e887a]">LEVEL</div>
                              <div className="text-lg font-bold leading-none text-[#f2d77e] lb-tabular">
                                {sk.level}
                              </div>
                            </div>
                            {open ? (
                              <ChevronUp className="h-4 w-4 text-[#8e887a]" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-[#8e887a]" />
                            )}
                          </div>
                        </div>
                        {open && (
                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/6 pt-3 text-xs">
                            <span className="text-[#b7b0a0]">
                              Focused drill improves skill mastery and unlocks higher checks.
                            </span>
                            <button
                              type="button"
                              onClick={() => onPracticeSkill(sk.id)}
                              className="whitespace-nowrap rounded-lg border border-[#d4af37]/45 bg-[#d4af37]/15 px-3 py-1.5 font-semibold text-[#f2d77e] transition-colors hover:bg-[#d4af37]/25"
                            >
                              +30 XP Drill
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* ================= CHARACTER -> TRAITS ================= */}
          {topMode === 'character' && charTab === 'traits' && (
            <div className="space-y-4">
              {(char.unlockableTraits?.length ?? 0) > 0 && (
                <button
                  type="button"
                  onClick={() => setUnlockTraitsOpen((v) => !v)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#d4af37]/35 bg-[#17130d] px-4 py-3 text-sm font-semibold text-[#f7f4ec] transition-colors hover:border-[#f2d77e]/55"
                >
                  <span>Unlockable Traits ({char.unlockableTraits?.length})</span>
                  <ChevronRight className="h-4 w-4 text-[#f2d77e]" />
                </button>
              )}

              {unlockTraitsOpen && (char.unlockableTraits?.length ?? 0) > 0 && (
                <div className="space-y-2 rounded-2xl border border-[#d4af37]/20 bg-[#101016] p-3.5">
                  {char.unlockableTraits!.map((tr) => (
                    <div
                      key={tr.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#15151d] p-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#f7f4ec]">{tr.name}</div>
                        <div className="mt-0.5 text-xs text-emerald-400">
                          {tr.bonuses.map((b) => `${b.label} (+${b.delta})`).join(' · ')}
                        </div>
                        <p className="mt-1 text-xs text-[#b7b0a0]">{tr.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUnlockTrait(tr.id)}
                        className="lb-gold-btn shrink-0 rounded-lg px-3 py-1.5 text-xs"
                      >
                        Unlock
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
                <input
                  type="text"
                  value={traitSearch}
                  onChange={(e) => setTraitSearch(e.target.value)}
                  placeholder="Search traits..."
                  aria-label="Search traits"
                  className="h-10 w-full rounded-xl border border-[#d4af37]/18 bg-[#101016] pl-9 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
                />
              </div>

              {groupedTraits.map(([category, traits]) => (
                <div key={category} className="space-y-2">
                  <div className="px-1 text-[11px] font-bold uppercase tracking-widest text-[#d4af37]/80">
                    {category}
                  </div>
                  {traits.map((tr) => (
                    <div key={tr.id} className="rounded-xl border border-white/8 bg-[#0f0f15] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#f7f4ec]">{tr.name}</span>
                        <span className="rounded border border-[#d4af37]/25 bg-[#d4af37]/10 px-2 py-0.5 text-[10px] text-[#f2d77e]">
                          Active
                        </span>
                      </div>
                      {tr.bonuses.length > 0 && (
                        <div className="mt-1 text-xs font-medium text-emerald-400">
                          {tr.bonuses.map((b) => `${b.label} (+${b.delta})`).join(' | ')}
                        </div>
                      )}
                      <p className="mt-1.5 text-xs leading-relaxed text-[#b7b0a0]">{tr.description}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* ================= CHARACTER -> ABILITIES ================= */}
          {topMode === 'character' && charTab === 'abilities' && (
            <div className="space-y-4">
              {(char.learnableAbilities?.length ?? 0) > 0 && (
                <button
                  type="button"
                  onClick={() => setLearnAbilitiesOpen((v) => !v)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#d4af37]/35 bg-[#17130d] px-4 py-3 text-sm font-semibold text-[#f7f4ec] transition-colors hover:border-[#f2d77e]/55"
                >
                  <span>Learn Abilities</span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#d4af37] px-2 py-0.5 text-[11px] font-bold text-[#090806]">
                      {char.learnableAbilities?.length} READY
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#f2d77e]" />
                  </div>
                </button>
              )}

              {learnAbilitiesOpen && (char.learnableAbilities?.length ?? 0) > 0 && (
                <div className="space-y-2 rounded-2xl border border-[#d4af37]/20 bg-[#101016] p-3.5">
                  {char.learnableAbilities!.map((ab) => (
                    <div
                      key={ab.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#15151d] p-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#f7f4ec]">{ab.name}</div>
                        <div className="mt-0.5 text-xs text-[#f2d77e]">
                          {ab.classification} · +{ab.checkBonus ?? 90} check · {ab.cost} {ab.resourceType}
                        </div>
                        <p className="mt-1 text-xs text-[#b7b0a0]">{ab.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLearnAbility(ab.id)}
                        className="lb-gold-btn shrink-0 rounded-lg px-3 py-1.5 text-xs"
                      >
                        Learn
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
                <input
                  type="text"
                  value={abilitySearch}
                  onChange={(e) => setAbilitySearch(e.target.value)}
                  placeholder="Search abilities..."
                  aria-label="Search abilities"
                  className="h-10 w-full rounded-xl border border-[#d4af37]/18 bg-[#101016] pl-9 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                {filteredAbilities.map((ab) => {
                  const open = expandedId === ab.id;
                  return (
                    <div key={ab.id} className="rounded-xl border border-white/8 bg-[#0f0f15] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setExpandedId(open ? null : ab.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#f7f4ec]">{ab.name}</span>
                            <span className="rounded border border-[#d4af37]/30 bg-[#d4af37]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#f2d77e] lb-tabular">
                              +{ab.checkBonus ?? 85}
                            </span>
                            <span className="text-[11px] text-[#8e887a]">
                              {ab.cooldown === 0 ? 'No cooldown' : `${ab.cooldown} turn cooldown`}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#b7b0a0]">{ab.description}</p>
                        </button>
                        <button
                          type="button"
                          disabled={ab.currentCooldown > 0}
                          onClick={() => onUseAbility(ab)}
                          className="lb-gold-btn shrink-0 rounded-lg px-3 py-1.5 text-xs"
                        >
                          {ab.currentCooldown > 0 ? `CD ${ab.currentCooldown}` : 'Cast'}
                        </button>
                      </div>

                      {open && (
                        <div className="mt-3 space-y-2 border-t border-white/8 pt-3 text-xs text-[#b7b0a0]">
                          <div className="flex flex-wrap gap-3 lb-tabular">
                            <span>
                              Cost: {ab.cost} {ab.resourceType}
                            </span>
                            <span>Mastery: {ab.mastery}%</span>
                            {ab.evolutionTarget && (
                              <span className="text-[#f2d77e]">Evolves → {ab.evolutionTarget}</span>
                            )}
                          </div>
                          <div className="text-[#8e887a]">Weakness: {ab.weakness}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= JOURNAL -> QUESTS ================= */}
          {topMode === 'journal' && journalTab === 'quests' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[#d4af37]/80">
                  Active Quests
                </div>
                {campaign.quests.map((q) => (
                  <div key={q.id} className="space-y-3 rounded-2xl border border-[#d4af37]/15 bg-[#0f0f15] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[#f7f4ec]">{q.title}</div>
                        <div className="mt-0.5 text-xs text-[#8e887a]">
                          {q.type} · {q.issuer}
                        </div>
                      </div>
                      <span className="rounded-md border border-[#d4af37]/30 bg-[#d4af37]/15 px-2 py-0.5 text-[11px] font-semibold text-[#f2d77e]">
                        {q.status}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#c9c2b2]">{q.description}</p>
                    <div className="space-y-1.5">
                      {q.objectives.map((obj) => (
                        <button
                          key={obj.id}
                          type="button"
                          onClick={() => onToggleQuestObjective(q.id, obj.id)}
                          className="flex w-full items-center gap-2.5 rounded-lg bg-white/[0.03] px-3 py-2 text-left text-xs transition-colors hover:bg-white/[0.06]"
                        >
                          <span
                            className={cn(
                              'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                              obj.done ? 'border-[#d4af37] bg-[#d4af37] text-[#090806]' : 'border-white/30'
                            )}
                          >
                            {obj.done && <Check className="h-3 w-3" />}
                          </span>
                          <span className={cn(obj.done ? 'text-[#7f796c] line-through' : 'text-[#f7f4ec]/90')}>
                            {obj.text}
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="text-[11px] font-medium text-emerald-300">Reward: {q.reward}</div>
                  </div>
                ))}
              </div>

              {/* Canon Storyline Arcs */}
              <div className="space-y-2.5 pt-2">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[#d4af37]/80">
                  Canon Storyline Roadmap ({universe.arcs.length} Arcs)
                </div>
                {universe.arcs.map((arc) => {
                  const isCurrent = arc.id === campaign.activeArcId;
                  return (
                    <div
                      key={arc.id}
                      className={cn(
                        'rounded-2xl border p-4',
                        isCurrent ? 'border-[#d4af37]/45 bg-[#17130d]' : 'border-white/8 bg-[#0f0f15]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#f7f4ec]">{arc.title}</span>
                        <span className="text-[11px] text-[#f2d77e]">{arc.seasonLabel}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#b7b0a0]">{arc.summary}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= JOURNAL -> TIMELINE ================= */}
          {topMode === 'journal' && journalTab === 'timeline' && (
            <div className="space-y-5">
              <div className="space-y-3 rounded-2xl border border-[#d4af37]/15 bg-[#0f0f15] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#d4af37]/80">
                    Save Checkpoint &amp; Chronicle
                  </span>
                  <button
                    type="button"
                    onClick={onExportMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/25 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-[#f2d77e] transition-colors hover:bg-[#d4af37]/15"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export .md
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={checkpointName}
                    onChange={(e) => setCheckpointName(e.target.value)}
                    placeholder="Checkpoint label (e.g. Before Walpurgis)"
                    aria-label="Checkpoint label"
                    className="h-10 flex-1 rounded-xl border border-[#d4af37]/18 bg-[#14141c] px-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const label = checkpointName.trim() || `Chapter ${campaign.chapter} · Turn ${campaign.turnCount}`;
                      onSaveCheckpoint(label, campaign.currentObjective);
                      setCheckpointName('');
                    }}
                    className="lb-gold-btn inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[#b7b0a0]">
                  Timeline Branches ({campaign.branches.length})
                </div>
                {campaign.branches.map((br) => (
                  <div
                    key={br.id}
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-xl border p-3.5',
                      br.id === campaign.activeBranchId
                        ? 'border-[#d4af37]/50 bg-[#17130d]'
                        : 'border-white/8 bg-[#0f0f15]'
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#f7f4ec]">
                        <GitBranch className="h-3.5 w-3.5 text-[#f2d77e]" />
                        {br.name}
                      </div>
                      <div className="mt-0.5 text-xs text-[#b7b0a0]">{br.description}</div>
                    </div>
                    {br.id !== campaign.activeBranchId && (
                      <button
                        type="button"
                        onClick={() => onSwitchBranch(br.id)}
                        className="rounded-lg border border-[#d4af37]/30 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#f2d77e] hover:bg-[#d4af37]/15"
                      >
                        Switch
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {campaign.checkpoints.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-[#b7b0a0]">
                    Saved Checkpoints ({campaign.checkpoints.length})
                  </div>
                  {campaign.checkpoints.map((cp) => (
                    <div
                      key={cp.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0f0f15] p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#f7f4ec]">{cp.name}</div>
                        <div className="text-xs text-[#8e887a]">
                          Ch.{cp.chapter} · {cp.location} · {cp.messageCount} turns
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRestoreCheckpoint(cp.id)}
                        className="rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/10 px-3 py-1.5 text-xs font-semibold text-[#f2d77e] hover:bg-[#d4af37]/20"
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[#b7b0a0]">
                  Canon Divergences ({campaign.divergences.length})
                </div>
                {campaign.divergences.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 p-4 text-xs text-[#7f796c]">
                    Canon timeline remains intact so far. Defying major events logs permanent ripple effects here.
                  </div>
                ) : (
                  campaign.divergences.map((dv) => (
                    <div key={dv.id} className="rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/[0.07] p-3.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#f2d77e]">
                        <span>{dv.canonEventTitle}</span>
                        <span>{dv.severity}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#f7f4ec]/85">{dv.changeDescription}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ================= JOURNAL -> WORLD & LORE INDEX ================= */}
          {topMode === 'journal' && journalTab === 'world' && (
            <div className="space-y-4">
              {worldSection === 'index' && (
                <div className="space-y-2.5">
                  <div className="px-1 text-[11px] font-semibold uppercase tracking-widest text-[#d4af37]/80">
                    World Index · {universe.name}
                  </div>
                  {(
                    [
                      {
                        id: 'lorebook',
                        title: 'Anime Canon Lorebook',
                        subtitle: `${lorebookEntries.length} multi-season canon dossiers actively injected into AI turns`,
                        icon: BookMarked,
                      },
                      {
                        id: 'characters',
                        title: 'Canon Cast Directory',
                        subtitle: `${universe.npcs.length} anime NPCs with official portraits, factions & secrets`,
                        icon: Users,
                      },
                      {
                        id: 'regions',
                        title: 'Regions & Strongholds',
                        subtitle: `${universe.locations.length} interconnected strongholds and cities`,
                        icon: MapPin,
                      },
                      {
                        id: 'factions',
                        title: 'Factions & Powers',
                        subtitle: `${universe.factions.length} political blocs and sovereign structures`,
                        icon: Shield,
                      },
                      {
                        id: 'memories',
                        title: '10-Layer Memory Vault',
                        subtitle: `${activeMemories.length} persistent facts active in this timeline`,
                        icon: BookOpen,
                      },
                    ] as const
                  ).map((row) => {
                    const Icon = row.icon;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => setWorldSection(row.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#d4af37]/15 bg-[#0f0f15] p-4 text-left transition-all hover:border-[#d4af37]/45 hover:bg-[#15130f]"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/25 bg-[#d4af37]/10 text-[#f2d77e]">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#f7f4ec]">{row.title}</div>
                            <div className="mt-0.5 truncate text-xs text-[#b7b0a0]">{row.subtitle}</div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#d4af37]/70" />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* WORLD -> ANIME CANON LOREBOOK */}
              {worldSection === 'lorebook' && (
                <div className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => setWorldSection('index')}
                    className="text-xs font-semibold text-[#f2d77e] hover:underline"
                  >
                    ← Back to World Index
                  </button>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
                      <input
                        type="text"
                        value={loreSearch}
                        onChange={(e) => setLoreSearch(e.target.value)}
                        placeholder={`Search ${lorebookEntries.length} canon lore entries...`}
                        aria-label="Search canon lorebook"
                        className="h-10 w-full rounded-xl border border-[#d4af37]/18 bg-[#101016] pl-9 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
                      />
                    </div>
                    <select
                      value={loreCategoryFilter}
                      onChange={(e) => setLoreCategoryFilter(e.target.value)}
                      aria-label="Filter lorebook by category"
                      className="h-10 rounded-xl border border-[#d4af37]/18 bg-[#101016] px-3 text-xs text-[#f7f4ec] focus:border-[#d4af37]/60 focus:outline-none"
                    >
                      {loreCategories.map((cat) => (
                        <option key={cat} value={cat} className="bg-[#0d0d12]">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-xs text-[#8e887a] lb-tabular">
                    Showing {filteredLorebook.length} of {lorebookEntries.length} canon dossiers
                  </div>

                  <div className="space-y-2.5">
                    {filteredLorebook.map((entry) => {
                      const open = expandedId === entry.id;
                      return (
                        <div
                          key={entry.id}
                          className="overflow-hidden rounded-xl border border-[#d4af37]/18 bg-[#0f0f15]"
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedId(open ? null : entry.id)}
                            className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-white/[0.02]"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-[#f7f4ec]">{entry.title}</span>
                                <span className="rounded border border-[#d4af37]/25 bg-[#d4af37]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#f2d77e]">
                                  {entry.category}
                                </span>
                                {entry.alwaysInject && (
                                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                    Core Law
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 text-[11px] text-[#d4af37]/80">{entry.seasonOrArc}</div>
                              <p className="mt-1 text-xs leading-relaxed text-[#b7b0a0]">{entry.summary}</p>
                            </div>
                            {open ? (
                              <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-[#d4af37]" />
                            ) : (
                              <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-[#8e887a]" />
                            )}
                          </button>

                          {open && (
                            <div className="space-y-3 border-t border-[#d4af37]/12 bg-black/30 p-4 text-xs">
                              <p className="leading-relaxed text-[#f7f4ec]/90">{entry.content}</p>
                              <div className="flex flex-wrap gap-1.5">
                                {entry.keywords.slice(0, 8).map((kw) => (
                                  <span
                                    key={kw}
                                    className="rounded border border-white/8 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#b7b0a0]"
                                  >
                                    #{kw}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* WORLD -> CHARACTERS (ALL CANON UNIVERSE NPCS WITH OFFICIAL PORTRAITS) */}
              {worldSection === 'characters' && (
                <div className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWorldSection('index');
                      setSelectedNpc(null);
                    }}
                    className="text-xs font-semibold text-[#f2d77e] hover:underline"
                  >
                    ← Back to World Index
                  </button>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e887a]" />
                      <input
                        type="text"
                        value={npcSearch}
                        onChange={(e) => setNpcSearch(e.target.value)}
                        placeholder={`Search ${allCampaignNpcs.length} cast & encounters...`}
                        aria-label="Search characters and encounters"
                        className="h-10 w-full rounded-xl border border-[#d4af37]/18 bg-[#101016] pl-9 pr-3 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
                      />
                    </div>
                    <select
                      value={npcRankFilter}
                      onChange={(e) => setNpcRankFilter(e.target.value)}
                      aria-label="Filter characters by rank"
                      className="h-10 rounded-xl border border-[#d4af37]/18 bg-[#101016] px-3 text-xs text-[#f7f4ec] focus:border-[#d4af37]/60 focus:outline-none"
                    >
                      <option value="All" className="bg-[#0d0d12]">All Ranks (SS–F)</option>
                      {NPC_RANK_ORDER.map((r) => (
                        <option key={r} value={r} className="bg-[#0d0d12]">
                          {r} Rank
                        </option>
                      ))}
                    </select>
                    <select
                      value={npcFactionFilter}
                      onChange={(e) => setNpcFactionFilter(e.target.value)}
                      aria-label="Filter characters by faction"
                      className="h-10 rounded-xl border border-[#d4af37]/18 bg-[#101016] px-3 text-xs text-[#f7f4ec] focus:border-[#d4af37]/60 focus:outline-none"
                    >
                      {npcFactions.map((f) => (
                        <option key={f} value={f} className="bg-[#0d0d12]">
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-xs text-[#8e887a] lb-tabular">
                    Showing {filteredNpcs.length} of {allCampaignNpcs.length} characters · Grouped SS → F
                  </div>

                  <div className="space-y-4">
                    {groupedNpcsByRank.map((group) => (
                      <div key={group.rank} className="space-y-2">
                        <div className="flex items-center justify-between border-b border-white/[0.06] pb-1.5 text-xs">
                          <span className={cn('font-semibold', group.meta.textColor)}>
                            {group.meta.label}
                          </span>
                          <span className="text-[11px] text-[#787368] lb-tabular">
                            {group.npcs.length}
                          </span>
                        </div>
                        {group.npcs.map((npc) => {
                          const isExpanded = selectedNpc?.id === npc.id;
                          const inScene = campaign.presentNpcIds.includes(npc.id);
                          const effRank = getEffectiveNpcRank(npc, campaign.npcRankOverrides);
                          const effMeta = getNpcRankMeta(effRank);
                          return (
                            <div
                              key={npc.id}
                              className="overflow-hidden rounded-xl border border-white/8 bg-[#0f0f15] transition-colors hover:border-[#d4af37]/25"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedNpc(isExpanded ? null : npc)}
                                className="flex w-full items-center gap-3 p-3 text-left hover:bg-white/[0.02]"
                              >
                                <CharacterPortrait
                                  name={npc.name}
                                  monogram={npc.monogram}
                                  accentHex={npc.accentHex}
                                  portraitUrl={npc.portraitUrl}
                                  tier={npc.tier}
                                  size="sm"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="truncate text-sm font-semibold text-[#f7f4ec]">{npc.name}</span>
                                    <span className={cn('text-[10px] font-semibold', effMeta.textColor)}>
                                      {effRank} Rank
                                    </span>
                                    {npc.isDynamic && (
                                      <span className="text-[10px] text-[#f2d77e]">
                                        · {getNpcKindLabel(npc.kind)}
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 truncate text-xs text-[#8e887a]">
                                    {npc.title} · {npc.faction}
                                  </div>
                                </div>
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4 shrink-0 text-[#f2d77e]" />
                                ) : (
                                  <ChevronDown className="h-4 w-4 shrink-0 text-[#8e887a]" />
                                )}
                              </button>

                          {isExpanded && (
                            <div className="space-y-3 border-t border-[#d4af37]/15 bg-black/35 p-3.5 text-xs">
                              {npc.portraitUrl && (
                                <CharacterPortrait
                                  name={npc.name}
                                  monogram={npc.monogram}
                                  accentHex={npc.accentHex}
                                  portraitUrl={npc.portraitUrl}
                                  subtitle={`${npc.title} · ${npc.race}`}
                                  size="hero"
                                  showScrimName
                                  className="h-52 rounded-xl"
                                />
                              )}
                              <p className="leading-relaxed text-[#f7f4ec]/90">{npc.canonRole}</p>
                              <div className="text-[#b7b0a0]">
                                <span className="font-semibold text-[#f2d77e]">Speech:</span> {npc.speechStyle}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {npc.abilities.map((ab) => (
                                  <span
                                    key={ab}
                                    className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#f7f4ec]/85"
                                  >
                                    {ab}
                                  </span>
                                ))}
                              </div>
                              <div className="flex justify-end pt-1">
                                <button
                                  type="button"
                                  disabled={inScene}
                                  onClick={() => onInviteNpcToScene(npc.id)}
                                  className="lb-gold-btn rounded-lg px-3.5 py-1.5 text-xs"
                                >
                                  {inScene ? 'In Current Scene' : 'Bring Into Scene'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WORLD -> REGIONS */}
              {worldSection === 'regions' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setWorldSection('index')}
                    className="text-xs font-semibold text-[#f2d77e] hover:underline"
                  >
                    ← Back to World Index
                  </button>
                  {universe.locations.map((loc) => {
                    const isHere = loc.id === campaign.currentLocationId;
                    return (
                      <div key={loc.id} className="space-y-2 rounded-xl border border-white/8 bg-[#0f0f15] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold text-[#f7f4ec]">{loc.name}</div>
                            <div className="text-xs text-[#8e887a]">
                              {loc.region} · {loc.faction} · Danger: {loc.danger}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={isHere}
                            onClick={() => onTravelToLocation(loc.id)}
                            className="lb-gold-btn shrink-0 rounded-lg px-3 py-1.5 text-xs"
                          >
                            {isHere ? 'Current' : 'Travel'}
                          </button>
                        </div>
                        <p className="text-xs leading-relaxed text-[#b7b0a0]">{loc.description}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* WORLD -> FACTIONS */}
              {worldSection === 'factions' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setWorldSection('index')}
                    className="text-xs font-semibold text-[#f2d77e] hover:underline"
                  >
                    ← Back to World Index
                  </button>
                  {universe.factions.map((fac) => (
                    <div key={fac.id} className="space-y-2 rounded-xl border border-white/8 bg-[#0f0f15] p-4">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-semibold text-[#f7f4ec]">{fac.name}</div>
                        <span className="text-xs text-[#d4af37]">Leader: {fac.leader}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#b7b0a0]">{fac.description}</p>
                      <div className="grid grid-cols-2 gap-3 pt-1 text-[11px] lb-tabular">
                        <div>
                          <div className="mb-1 flex justify-between text-[#b7b0a0]">
                            <span>Military</span>
                            <span>{fac.militaryStrength}/100</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full bg-gradient-to-r from-[#b58c24] to-[#f2d77e]"
                              style={{ width: `${fac.militaryStrength}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-[#b7b0a0]">
                            <span>Influence</span>
                            <span>{fac.influence}/100</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full bg-emerald-400" style={{ width: `${fac.influence}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* WORLD -> MEMORY VAULT */}
              {worldSection === 'memories' && (
                <div className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => setWorldSection('index')}
                    className="text-xs font-semibold text-[#f2d77e] hover:underline"
                  >
                    ← Back to World Index
                  </button>

                  <div className="space-y-2 rounded-xl border border-[#d4af37]/18 bg-[#0f0f15] p-3.5">
                    <div className="text-xs font-semibold text-[#f2d77e]">Add Permanent Story Fact</div>
                    <input
                      type="text"
                      value={memoryTitle}
                      onChange={(e) => setMemoryTitle(e.target.value)}
                      placeholder="Memory title..."
                      aria-label="Memory title"
                      className="h-9 w-full rounded-lg border border-white/10 bg-[#14141c] px-3 text-xs text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/50 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={memorySummary}
                        onChange={(e) => setMemorySummary(e.target.value)}
                        placeholder="Fact the AI narrator must never forget..."
                        aria-label="Memory summary"
                        className="h-9 flex-1 rounded-lg border border-white/10 bg-[#14141c] px-3 text-xs text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/50 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!memoryTitle.trim() || !memorySummary.trim()) return;
                          onAddMemoryNote(memoryTitle.trim(), memorySummary.trim());
                          setMemoryTitle('');
                          setMemorySummary('');
                        }}
                        className="lb-gold-btn inline-flex shrink-0 items-center gap-1 rounded-lg px-3 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Pin
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {activeMemories.map((mem) => (
                      <div key={mem.id} className="rounded-xl border border-white/8 bg-[#0f0f15] p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold text-[#f7f4ec]">{mem.title}</div>
                            <div className="mt-0.5 text-[11px] uppercase tracking-wider text-[#8e887a]">
                              {mem.layer.replace('_', ' ')} · Imp {mem.importance}/10
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleMemoryPin(mem.id)}
                            aria-label={`Toggle pin on ${mem.title}`}
                            className={cn(
                              'rounded-lg p-1.5 transition-colors',
                              mem.pinned
                                ? 'bg-[#d4af37]/15 text-[#f2d77e]'
                                : 'text-[#8e887a] hover:text-[#f7f4ec]'
                            )}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#b7b0a0]">{mem.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
