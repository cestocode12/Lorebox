'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, X } from 'lucide-react';
import type { NpcProfile, NpcRank, RelationshipState } from '@/lib/types';
import {
  estimateNpcHealth,
  getEffectiveNpcRank,
  getNpcKindLabel,
  getNpcRankMeta,
  getRelationshipTier,
} from '@/lib/engines/npc-rank-engine';
import { CharacterPortrait } from '@/components/ui/CharacterPortrait';
import { cn } from '@/lib/utils';

interface NpcProfileModalProps {
  npc: NpcProfile;
  relationship?: RelationshipState;
  rankOverrides?: Record<string, NpcRank>;
  onClose: () => void;
  onDirectMessage: (npc: NpcProfile, message: string) => void;
}

export function NpcProfileModal({
  npc,
  relationship,
  rankOverrides,
  onClose,
  onDirectMessage,
}: NpcProfileModalProps) {
  const [directText, setDirectText] = useState('');

  const rank = getEffectiveNpcRank(npc, rankOverrides);
  const rankMeta = getNpcRankMeta(rank);
  const hp = estimateNpcHealth(npc, rankOverrides);
  const trust = relationship?.trust ?? (npc.initialRelation === 'Ally' ? 35 : npc.initialRelation === 'Hostile' ? -55 : 0);
  const respect = relationship?.respect ?? (npc.initialRelation === 'Mentor' ? 30 : 10);
  const relTier = getRelationshipTier(trust, respect);
  const firstName = npc.name.split(' ')[0];
  const kindLabel = getNpcKindLabel(npc.kind);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = directText.trim();
    if (!cleaned) return;
    onDirectMessage(npc, cleaned);
    setDirectText('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 backdrop-blur-md sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Profile for ${npc.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0a0a0f] sm:h-auto sm:max-h-[90vh] sm:max-w-md sm:rounded-3xl sm:border sm:border-[#d4af37]/25 sm:shadow-[0_28px_90px_rgba(0,0,0,0.9)]"
      >
        {/* Circular Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${npc.name} profile`}
          className="absolute right-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/55 text-[#f7f4ec] backdrop-blur-md transition-colors hover:border-[#f2d77e] hover:text-[#f2d77e]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
          {/* Full-Bleed Portrait Hero */}
          <div className="relative h-[44vh] min-h-[280px] max-h-[420px] w-full overflow-hidden">
            <CharacterPortrait
              name={npc.name}
              monogram={npc.monogram}
              accentHex={npc.accentHex}
              portraitUrl={npc.portraitUrl}
              size="hero"
              className="h-full w-full rounded-none border-0"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/25 to-transparent" />

            <div className="absolute inset-x-5 bottom-4">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-[#f7f4ec] sm:text-4xl">
                {npc.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#a9a397]">
                <span className="truncate">{npc.location}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{npc.faction}</span>
                <span aria-hidden="true">·</span>
                <span className={cn('font-semibold', rankMeta.textColor)}>{rank} Rank</span>
                {npc.isDynamic && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#f2d77e]">{kindLabel}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Health & Segmented Relationship Meter Strip */}
          <div className="grid grid-cols-2 gap-5 border-b border-white/[0.07] px-5 py-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#9c9689]">Health</span>
                <span className="font-semibold text-[#f7f4ec] lb-tabular">
                  {hp.current} / {hp.max}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.1]">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#9c9689]">Relationship</span>
                <span className={cn('font-semibold', relTier.toneClass)}>{relTier.label}</span>
              </div>
              <div className="flex items-center gap-1" role="meter" aria-valuenow={relTier.segment} aria-valuemin={1} aria-valuemax={8} aria-label={`Relationship tier: ${relTier.label}`}>
                {Array.from({ length: 8 }).map((_, idx) => {
                  const active = idx < relTier.segment;
                  const isMarker = idx === relTier.segment - 1;
                  return (
                    <div
                      key={idx}
                      className={cn(
                        'relative h-1.5 flex-1 rounded-full transition-colors',
                        active
                          ? trust < -10
                            ? 'bg-rose-400'
                            : 'bg-[#e6e0d4]'
                          : 'bg-white/[0.14]'
                      )}
                    >
                      {isMarker && (
                        <span className="absolute -right-0.5 -top-1.5 h-4 w-[2px] rounded-full bg-[#f7f4ec]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial Sections */}
          <div className="space-y-5 px-5 py-5 pb-8">
            <section className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e887a]">
                Background
              </h3>
              <p className="text-[15px] leading-relaxed text-[#e6e0d4]">
                {npc.appearance || npc.canonRole}
              </p>
              {npc.canonRole && npc.canonRole !== npc.appearance && (
                <p className="pt-1 text-sm leading-relaxed text-[#a9a397]">{npc.canonRole}</p>
              )}
            </section>

            <section className="space-y-1.5 border-t border-white/[0.06] pt-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e887a]">
                Independent Agenda
              </h3>
              <p className="text-sm leading-relaxed text-[#d9d2c5]">{npc.goals}</p>
            </section>

            <section className="space-y-1.5 border-t border-white/[0.06] pt-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e887a]">
                Voice &amp; Demeanor
              </h3>
              <p className="text-sm leading-relaxed text-[#cfc9bc]">{npc.speechStyle}</p>
            </section>

            {npc.abilities.length > 0 && (
              <section className="space-y-2 border-t border-white/[0.06] pt-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e887a]">
                  Known Abilities
                </h3>
                <div className="text-sm text-[#e6e0d4]">{npc.abilities.join(' · ')}</div>
              </section>
            )}

            {relationship && (
              <section className="border-t border-white/[0.06] pt-4 text-xs text-[#9c9689] lb-tabular">
                Trust {relationship.trust} · Respect {relationship.respect} · Familiarity {relationship.familiarity}%
              </section>
            )}
          </div>
        </div>

        {/* Sticky Bottom Direct Message Composer */}
        <form
          onSubmit={handleSend}
          className="shrink-0 border-t border-white/[0.07] bg-[#0a0a0f]/96 px-4 py-3.5 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 rounded-full border border-white/12 bg-[#14141b] pl-4 pr-1.5 py-1.5 focus-within:border-[#d4af37]/60">
            <input
              type="text"
              value={directText}
              onChange={(e) => setDirectText(e.target.value)}
              placeholder={`Say something to ${firstName}...`}
              aria-label={`Say something to ${npc.name}`}
              className="flex-1 bg-transparent text-sm text-[#f7f4ec] placeholder:text-[#787368] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!directText.trim()}
              aria-label={`Send message to ${npc.name}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2a2a35] text-[#f7f4ec] transition-colors hover:bg-[#d4af37] hover:text-[#060608] disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
