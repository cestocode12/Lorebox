'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';
import {
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import type { AssistantMessage, Campaign, UniverseLocation } from '@/lib/types';
import { getUniverse } from '@/lib/universes';
import {
  getLocationSubAreas,
  getUniverseBackdrop,
} from '@/lib/engines/progression-engine';
import type { EngineStatePatch } from '@/lib/engines/ai-director-engine';
import { cn } from '@/lib/utils';

type TopMode = 'map' | 'chat';
type MapSubTab = 'map' | 'location';

interface MapAssistantViewProps {
  campaign: Campaign;
  initialMode: TopMode;
  onClose: () => void;
  onTravelToLocation: (locationId: string) => void;
  onSelectSubArea: (subAreaName: string) => void;
  onToggleStudioMode: (enabled: boolean) => void;
  onUndoTurn: () => void;
  onAssistantExchange: (userMsg: AssistantMessage, replyMsg: AssistantMessage, patch?: EngineStatePatch) => void;
}

const DANGER_LEVELS: Record<UniverseLocation['danger'], string> = {
  Safe: 'Lvl 1–10',
  Low: 'Lvl 5–20',
  Moderate: 'Lvl 15–45',
  High: 'Lvl 40–75',
  Extreme: 'Lvl 75+',
};

let assistantIdSeq = 0;
function nextAssistantId(prefix: string): string {
  assistantIdSeq += 1;
  return `${prefix}_${Date.now()}_${assistantIdSeq}`;
}

export function MapAssistantView({
  campaign,
  initialMode,
  onClose,
  onTravelToLocation,
  onSelectSubArea,
  onToggleStudioMode,
  onUndoTurn,
  onAssistantExchange,
}: MapAssistantViewProps) {
  const universe = getUniverse(campaign.universeId);
  const backdropSrc = getUniverseBackdrop(campaign.universeId);
  const currentLocation = universe.locations.find((l) => l.id === campaign.currentLocationId) ?? universe.locations[0];

  const [topMode, setTopMode] = useState<TopMode>(initialMode);
  const [mapTab, setMapTab] = useState<MapSubTab>('map');
  const [zoom, setZoom] = useState<number>(100);
  const [regionFilter, setRegionFilter] = useState<string>('All Regions');
  const [selectedLocId, setSelectedLocId] = useState<string>(currentLocation.id);
  const [bgExpanded, setBgExpanded] = useState<boolean>(true);

  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [pendingUserMsg, setPendingUserMsg] = useState<AssistantMessage | null>(null);

  const regions = useMemo(() => {
    const set = new Set<string>();
    universe.locations.forEach((l) => set.add(l.region));
    return ['All Regions', ...Array.from(set)];
  }, [universe.locations]);

  const visibleLocations = useMemo(() => {
    if (regionFilter === 'All Regions') return universe.locations;
    return universe.locations.filter((l) => l.region === regionFilter);
  }, [universe.locations, regionFilter]);

  const selectedLocation =
    universe.locations.find((l) => l.id === selectedLocId) ?? currentLocation;

  const subAreas = useMemo(
    () => getLocationSubAreas(currentLocation.id, currentLocation.name),
    [currentLocation.id, currentLocation.name]
  );

  const visitedSet = useMemo(
    () => new Set(campaign.visitedLocationIds ?? [campaign.currentLocationId]),
    [campaign.visitedLocationIds, campaign.currentLocationId]
  );

  const studioMode = Boolean(campaign.studioMode);
  const messages = campaign.assistantMessages ?? [];
  const canUndo = (campaign.undoStack?.length ?? 0) > 0;

  const handleSendAssistant = async (promptOverride?: string) => {
    const q = (promptOverride ?? chatInput).trim();
    if (!q || isThinking) return;
    setChatInput('');
    setIsThinking(true);

    const userMsg: AssistantMessage = {
      id: nextAssistantId('am_u'),
      role: 'user',
      text: q,
      studioMode,
      createdAt: new Date().toISOString(),
    };
    setPendingUserMsg(userMsg);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign,
          question: q,
          studioMode,
        }),
      });
      const data = await res.json();
      const replyMsg: AssistantMessage = {
        id: nextAssistantId('am_a'),
        role: 'assistant',
        text: data.reply || data.error || 'Unable to inspect campaign right now.',
        studioMode,
        createdAt: new Date().toISOString(),
      };
      setPendingUserMsg(null);
      onAssistantExchange(userMsg, replyMsg, studioMode ? data.statePatch : undefined);
    } catch {
      const replyMsg: AssistantMessage = {
        id: nextAssistantId('am_e'),
        role: 'assistant',
        text: 'Network error contacting the GM Assistant. Try again in a moment.',
        studioMode,
        createdAt: new Date().toISOString(),
      };
      setPendingUserMsg(null);
      onAssistantExchange(userMsg, replyMsg);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="World Map and Assistant"
    >
      <motion.div
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-full w-full max-w-2xl flex-col border-l border-[#d4af37]/20 bg-[#08080c] text-[#f7f4ec] shadow-2xl"
      >
        {/* Top Segmented Toggle: Map | Assistant */}
        <div className="flex items-center gap-3 border-b border-[#d4af37]/15 bg-[#0a0a0f]/95 px-4 py-3.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map and assistant overlay"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/20 bg-white/[0.03] text-[#b7b0a0] transition-colors hover:border-[#d4af37]/50 hover:text-[#f2d77e]"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="grid max-w-xs flex-1 grid-cols-2 rounded-xl border border-[#d4af37]/18 bg-[#101016] p-1">
            <button
              type="button"
              onClick={() => setTopMode('map')}
              className={cn(
                'rounded-lg py-1.5 text-sm font-semibold transition-all',
                topMode === 'map'
                  ? 'bg-gradient-to-r from-[#d4af37]/25 to-[#f2d77e]/15 text-[#f2d77e] ring-1 ring-[#d4af37]/40'
                  : 'text-[#8e887a] hover:text-[#f7f4ec]'
              )}
            >
              Atlas
            </button>
            <button
              type="button"
              onClick={() => setTopMode('chat')}
              className={cn(
                'rounded-lg py-1.5 text-sm font-semibold transition-all',
                topMode === 'chat'
                  ? 'bg-gradient-to-r from-[#d4af37]/25 to-[#f2d77e]/15 text-[#f2d77e] ring-1 ring-[#d4af37]/40'
                  : 'text-[#8e887a] hover:text-[#f7f4ec]'
              )}
            >
              Assistant
            </button>
          </div>
        </div>

        {/* ================= MAP MODE ================= */}
        {topMode === 'map' && (
          <>
            <div className="flex items-center gap-1 border-b border-[#d4af37]/12 bg-[#0b0b10] px-4">
              {(
                [
                  { id: 'map', label: 'World Map' },
                  { id: 'location', label: 'Current District' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMapTab(tab.id)}
                  className={cn(
                    'relative px-4 py-3 text-sm font-medium transition-colors',
                    mapTab === tab.id ? 'text-[#f2d77e]' : 'text-[#8e887a] hover:text-[#f7f4ec]'
                  )}
                >
                  {tab.label}
                  {mapTab === tab.id && (
                    <motion.span
                      layoutId="map-subtab-underline"
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#b89226] via-[#f2d77e] to-[#d4af37]"
                    />
                  )}
                </button>
              ))}
            </div>

            {mapTab === 'map' ? (
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    aria-label="Filter map by region"
                    className="h-9 rounded-xl border border-[#d4af37]/20 bg-[#101016] px-3 text-xs font-medium text-[#f7f4ec] focus:border-[#d4af37]/60 focus:outline-none"
                  >
                    {regions.map((r) => (
                      <option key={r} value={r} className="bg-[#0d0d12]">
                        {r}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1 rounded-xl border border-[#d4af37]/20 bg-[#101016] p-1">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(80, z - 20))}
                      aria-label="Zoom out map"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[#b7b0a0] hover:bg-white/10 hover:text-[#f2d77e]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-11 text-center text-xs font-semibold text-[#f2d77e] lb-tabular">
                      {zoom}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(180, z + 20))}
                      aria-label="Zoom in map"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[#b7b0a0] hover:bg-white/10 hover:text-[#f2d77e]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Zoomable Gilded Cartographic Viewport */}
                <div className="relative h-[380px] w-full overflow-auto rounded-2xl border border-[#d4af37]/25 bg-[#0b0b10]">
                  <div
                    className="relative origin-top-left transition-transform"
                    style={{
                      width: `${zoom}%`,
                      height: `${Math.max(100, zoom)}%`,
                      minWidth: '100%',
                      minHeight: '380px',
                    }}
                  >
                    <Image
                      src={backdropSrc}
                      alt="World map atmosphere"
                      fill
                      sizes="640px"
                      referrerPolicy="no-referrer"
                      className="object-cover opacity-20"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundImage:
                          'radial-gradient(rgba(212,175,55,0.12) 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                      }}
                    />

                    {/* Connected Route Lines */}
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      {visibleLocations.map((loc) =>
                        loc.connectedTo.map((targetId) => {
                          const target = visibleLocations.find((t) => t.id === targetId);
                          if (!target || loc.id > target.id) return null;
                          return (
                            <line
                              key={`${loc.id}-${target.id}`}
                              x1={loc.x}
                              y1={loc.y}
                              x2={target.x}
                              y2={target.y}
                              stroke="rgba(212, 175, 55, 0.42)"
                              strokeWidth="0.6"
                              strokeDasharray="1.6 1.4"
                            />
                          );
                        })
                      )}
                    </svg>

                    {/* Clickable Location Pins */}
                    {visibleLocations.map((loc) => {
                      const isHere = loc.id === campaign.currentLocationId;
                      const isSelected = loc.id === selectedLocation.id;
                      const isVisited = visitedSet.has(loc.id);
                      const hasConnectedQuest = loc.connectedTo.includes(campaign.currentLocationId) && !isVisited;

                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => setSelectedLocId(loc.id)}
                          aria-label={`Select map location ${loc.name}`}
                          style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
                          className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 focus:outline-none"
                        >
                          <div
                            className={cn(
                              'flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-lg transition-transform group-hover:scale-110',
                              isHere
                                ? 'border-[#fff7db] bg-gradient-to-br from-[#f2d77e] to-[#b58c24] text-[#090806]'
                                : isSelected
                                ? 'border-[#f2d77e] bg-[#1e190f] text-[#f2d77e]'
                                : isVisited
                                ? 'border-emerald-400/60 bg-[#121e1a] text-emerald-300'
                                : 'border-[#d4af37]/30 bg-[#121218] text-[#b7b0a0]'
                            )}
                          >
                            {isHere ? (
                              <Compass className="h-4 w-4" />
                            ) : hasConnectedQuest ? (
                              <span className="text-xs font-extrabold text-[#f2d77e]">!</span>
                            ) : isVisited ? (
                              <MapPin className="h-3.5 w-3.5" />
                            ) : (
                              <HelpCircle className="h-3.5 w-3.5" />
                            )}
                          </div>
                          <span
                            className={cn(
                              'whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md',
                              isHere
                                ? 'border-[#d4af37]/70 bg-[#18140c]/95 text-[#f2d77e]'
                                : 'border-white/10 bg-[#08080c]/90 text-[#f7f4ec]/85'
                            )}
                          >
                            {loc.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Map Legend Overlay */}
                  <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-xl border border-[#d4af37]/20 bg-[#08080c]/90 px-3 py-1.5 text-[11px] text-[#b7b0a0] backdrop-blur-md">
                    <span className="font-bold text-[#d4af37]">KEY:</span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#f2d77e]" />
                      You
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="font-bold text-[#f2d77e]">!</span>
                      Reachable
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="font-bold text-[#8e887a]">?</span>
                      Unexplored
                    </span>
                  </div>
                </div>

                {/* Selected Location Action Card */}
                <div className="space-y-3 rounded-2xl border border-[#d4af37]/20 bg-[#0f0f15] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[#f7f4ec]">{selectedLocation.name}</h3>
                        <span className="rounded-md border border-[#d4af37]/25 bg-[#d4af37]/10 px-2 py-0.5 text-[10px] font-semibold text-[#f2d77e]">
                          {DANGER_LEVELS[selectedLocation.danger]}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-[#8e887a]">
                        {selectedLocation.region} · {selectedLocation.faction} · {selectedLocation.type}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={selectedLocation.id === campaign.currentLocationId}
                      onClick={() => {
                        onTravelToLocation(selectedLocation.id);
                        setMapTab('location');
                      }}
                      className="lb-gold-btn shrink-0 rounded-xl px-4 py-2 text-xs"
                    >
                      {selectedLocation.id === campaign.currentLocationId ? 'You Are Here' : 'Travel Here'}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-[#c9c2b2]">{selectedLocation.description}</p>
                  {selectedLocation.services.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedLocation.services.map((s) => (
                        <span
                          key={s}
                          className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#b7b0a0]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* ================= MAP -> LOCATION SUB-AREAS ================= */
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-[#d4af37]/25">
                  <Image
                    src={backdropSrc}
                    alt={currentLocation.name}
                    fill
                    sizes="640px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-black/45 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4">
                    <div className="text-xs font-semibold uppercase tracking-widest text-[#f2d77e]">
                      {currentLocation.region} · {DANGER_LEVELS[currentLocation.danger]}
                    </div>
                    <h2 className="mt-0.5 font-display text-xl font-bold text-[#f7f4ec]">{currentLocation.name}</h2>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#d4af37]/15 bg-[#0f0f15]">
                  <button
                    type="button"
                    onClick={() => setBgExpanded((v) => !v)}
                    className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-[#f7f4ec]"
                  >
                    <span>Background</span>
                    {bgExpanded ? (
                      <ChevronUp className="h-4 w-4 text-[#d4af37]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#8e887a]" />
                    )}
                  </button>
                  {bgExpanded && (
                    <div className="border-t border-white/6 px-4 py-3 text-xs leading-relaxed text-[#b7b0a0]">
                      {currentLocation.description} Controlled by{' '}
                      <strong className="text-[#f2d77e]">{currentLocation.faction}</strong>.
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="px-1 text-[11px] font-semibold uppercase tracking-widest text-[#d4af37]/80">
                    Current Area
                  </div>
                  <div className="rounded-2xl border border-[#d4af37]/40 bg-[#17130d] p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#f7f4ec]">
                      <MapPin className="h-4 w-4 text-[#f2d77e]" />
                      {campaign.currentSubArea || subAreas[0].name}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#c9c2b2]">
                      {subAreas.find((s) => s.name === campaign.currentSubArea)?.description ?? subAreas[0].description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="px-1 text-[11px] font-semibold uppercase tracking-widest text-[#b7b0a0]">
                    Known Areas ({subAreas.length})
                  </div>
                  <div className="space-y-2">
                    {subAreas.map((area) => {
                      const active = (campaign.currentSubArea || subAreas[0].name) === area.name;
                      return (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => onSelectSubArea(area.name)}
                          className={cn(
                            'flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors',
                            active
                              ? 'border-[#d4af37]/50 bg-[#17130d]'
                              : 'border-white/8 bg-[#0f0f15] hover:border-[#d4af37]/30 hover:bg-[#14141c]'
                          )}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#f7f4ec]">{area.name}</span>
                              <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#b7b0a0]">
                                {area.tag}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#8e887a]">{area.description}</p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-[#f2d77e]">
                            {active ? 'Here' : 'Move'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= ASSISTANT / STUDIO MODE ================= */}
        {topMode === 'chat' && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/15 bg-[#0c0c12] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-xl border',
                    studioMode
                      ? 'border-[#f2d77e]/50 bg-[#d4af37]/20 text-[#f2d77e]'
                      : 'border-[#d4af37]/25 bg-[#d4af37]/10 text-[#d4af37]'
                  )}
                >
                  {studioMode ? <Wrench className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#f7f4ec]">Game Engine Assistant</div>
                  <div className="text-[11px] text-[#8e887a]">
                    {studioMode
                      ? 'Studio mode ON — can edit HP, stats, items, levels & turns'
                      : 'Ask rules, canon lorebook, or stat questions'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {canUndo && (
                  <button
                    type="button"
                    onClick={onUndoTurn}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d4af37]/25 bg-white/5 px-2.5 text-xs font-semibold text-[#f7f4ec] hover:border-[#d4af37]/50 hover:text-[#f2d77e]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Undo Turn
                  </button>
                )}

                <button
                  type="button"
                  role="switch"
                  aria-checked={studioMode}
                  aria-label="Toggle Studio mode"
                  onClick={() => onToggleStudioMode(!studioMode)}
                  className={cn(
                    'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors',
                    studioMode
                      ? 'border-[#f2d77e]/60 bg-[#d4af37]/20 text-[#f2d77e]'
                      : 'border-white/15 bg-white/5 text-[#b7b0a0] hover:border-[#d4af37]/35 hover:text-[#f7f4ec]'
                  )}
                >
                  <span>Studio mode</span>
                  <span
                    className={cn(
                      'inline-block h-3.5 w-3.5 rounded-full transition-colors',
                      studioMode ? 'bg-[#f2d77e]' : 'bg-white/30'
                    )}
                  />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 && !pendingUserMsg && (
                <div className="space-y-3 rounded-2xl border border-[#d4af37]/18 bg-[#0f0f15] p-5">
                  <div className="font-display text-sm font-semibold text-[#f2d77e]">
                    How can the GM Assistant help?
                  </div>
                  <p className="text-xs leading-relaxed text-[#b7b0a0]">
                    Query canon anime lore, check why a stat or resource changed, or switch on{' '}
                    <strong className="text-[#f2d77e]">Studio mode</strong> to directly heal resources, grant levels,
                    forge custom artifacts, or rewind a turn.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {[
                      'Explain my current stats and power scaling',
                      'Heal my Health and Energy to full',
                      'Grant +1 Level so I can pick a breakthrough',
                      'Spawn an A-rank monster into this scene',
                    ].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSendAssistant(chip)}
                        className="rounded-xl border border-[#d4af37]/20 bg-white/[0.03] px-3 py-1.5 text-xs text-[#c9c2b2] transition-colors hover:border-[#d4af37]/50 hover:text-[#f2d77e]"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {[...messages, ...(pendingUserMsg ? [pendingUserMsg] : [])].map((m) => (
                <div
                  key={m.id}
                  className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'max-w-[88%] rounded-2xl px-4 py-3 text-sm',
                      m.role === 'user'
                        ? 'border border-[#d4af37]/35 bg-[#1b160d] text-[#f7f4ec]'
                        : 'border border-white/10 bg-[#0f0f15] text-[#f7f4ec]/90'
                    )}
                  >
                    <div className="lb-prose text-xs leading-relaxed sm:text-sm">
                      <Markdown>{m.text}</Markdown>
                    </div>
                    {m.appliedPatches && m.appliedPatches.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/8 pt-2">
                        {m.appliedPatches.map((patch, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300"
                          >
                            Applied: {patch}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[#d4af37]/25 bg-[#0f0f15] px-4 py-2.5 text-xs text-[#f2d77e]">
                    <Sparkles className="h-3.5 w-3.5 animate-spin text-[#f2d77e]" />
                    <span>
                      {studioMode
                        ? 'Applying Studio Mode state update...'
                        : 'Consulting canon lorebook & campaign state...'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendAssistant();
              }}
              className="flex items-center gap-2 border-t border-[#d4af37]/15 bg-[#0a0a0f] p-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  studioMode
                    ? 'Studio mode: e.g. "Heal me to full and forge a magisteel ring"'
                    : 'Ask about canon lore, mechanics, or NPC motives...'
                }
                aria-label="Message GM Assistant"
                className="h-11 flex-1 rounded-2xl border border-[#d4af37]/20 bg-[#121218] px-4 text-sm text-[#f7f4ec] placeholder:text-[#7f796c] focus:border-[#d4af37]/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isThinking}
                aria-label="Send message to assistant"
                className="lb-gold-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            </form>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
