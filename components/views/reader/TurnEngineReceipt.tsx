'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import type { EngineChangeEntry, EnginePromptStats } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TurnEngineReceiptProps {
  changes: EngineChangeEntry[];
  promptStats?: EnginePromptStats;
  latencyMs?: number;
  defaultOpen?: boolean;
}

const CATEGORY_LABELS: Record<EngineChangeEntry['category'], { label: string; color: string }> = {
  profile: { label: 'Profile', color: 'text-[#f2d77e]' },
  level: { label: 'Level', color: 'text-[#f2d77e]' },
  vitals: { label: 'Vitals', color: 'text-emerald-300' },
  skill: { label: 'Skill', color: 'text-sky-300' },
  ability: { label: 'Ability', color: 'text-indigo-300' },
  inventory: { label: 'Item', color: 'text-amber-300' },
  quest: { label: 'Quest', color: 'text-emerald-300' },
  story: { label: 'Story', color: 'text-[#e5d4a1]' },
  relationship: { label: 'Bond', color: 'text-pink-300' },
  memory: { label: 'Memory', color: 'text-[#cfc9bc]' },
  divergence: { label: 'World Shift', color: 'text-rose-300' },
  world: { label: 'World', color: 'text-amber-200' },
  npc: { label: 'Cast', color: 'text-orange-300' },
};

export function TurnEngineReceipt({
  changes,
  promptStats,
  latencyMs,
  defaultOpen = false,
}: TurnEngineReceiptProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (!changes || changes.length === 0) return null;

  return (
    <div className="mt-2 border-t border-white/[0.06] pt-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-[11px] text-[#9c9689] transition-colors hover:text-[#f2d77e]"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <SlidersHorizontal className="h-3 w-3 shrink-0 text-[#d4af37]" />
          <span className="truncate font-medium text-[#cfc9bc]">
            {changes.length} engine update{changes.length === 1 ? '' : 's'}
          </span>
          <span aria-hidden="true" className="text-[#5e5950]">
            ·
          </span>
          <span className="truncate text-[#8e887a]">
            {changes
              .slice(0, 2)
              .map((c) => c.label)
              .join(' · ')}
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#8e887a]" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8e887a]" />
        )}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-1.5 pb-1 text-xs">
              {changes.map((entry, idx) => {
                const meta = CATEGORY_LABELS[entry.category] ?? { label: 'Update', color: 'text-[#cfc9bc]' };
                return (
                  <div
                    key={`${entry.category}-${idx}`}
                    className="flex items-baseline gap-2.5 text-[11px]"
                  >
                    <span className={cn('w-16 shrink-0 font-semibold', meta.color)}>
                      {meta.label}
                    </span>
                    <span className="text-[#e6e0d4]">{entry.label}</span>
                    {entry.detail && <span className="text-[#8e887a]">({entry.detail})</span>}
                  </div>
                );
              })}

              {promptStats && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-1.5 text-[10px] text-[#787368] lb-tabular">
                  <span>{promptStats.estimatedTokens} est. tokens</span>
                  <span aria-hidden="true">·</span>
                  <span>{promptStats.loreEntriesCount} lore</span>
                  <span aria-hidden="true">·</span>
                  <span>{promptStats.memoriesCount} memories</span>
                  {typeof latencyMs === 'number' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{(latencyMs / 1000).toFixed(1)}s</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
