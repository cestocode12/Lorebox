'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface CharacterPortraitProps {
  name: string;
  monogram: string;
  accentHex?: string;
  portraitUrl?: string;
  tier?: string;
  subtitle?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  showScrimName?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 'h-7 w-7 text-[10px] rounded-full',
  sm: 'h-10 w-10 text-xs rounded-full',
  md: 'h-12 w-12 text-sm rounded-xl',
  lg: 'h-16 w-16 text-base rounded-2xl',
  hero: 'h-72 w-full rounded-2xl',
};

export function CharacterPortrait({
  name,
  monogram,
  accentHex = '#d4af37',
  portraitUrl,
  subtitle,
  size = 'md',
  showScrimName = false,
  className,
}: CharacterPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasPortrait = Boolean(portraitUrl && !imgFailed);

  if (size === 'hero') {
    return (
      <div
        className={cn(
          'relative overflow-hidden border border-[#d4af37]/25 bg-[#0a0a0e]',
          SIZE_MAP.hero,
          className
        )}
      >
        {hasPortrait ? (
          <>
            {/* Ambient blurred backdrop so vertical AniList portraits never crop heads */}
            <Image
              src={portraitUrl!}
              alt=""
              fill
              sizes="420px"
              referrerPolicy="no-referrer"
              aria-hidden
              className="object-cover scale-125 opacity-25 blur-2xl"
              onError={() => setImgFailed(true)}
            />
            <Image
              src={portraitUrl!}
              alt={name}
              fill
              sizes="(max-width: 768px) 100vw, 480px"
              referrerPolicy="no-referrer"
              className="object-contain object-top relative z-10"
              onError={() => setImgFailed(true)}
            />
          </>
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center"
            style={{
              background: `radial-gradient(circle at 50% 35%, ${accentHex}30 0%, #09090d 72%)`,
            }}
          >
            <span className="font-serif text-4xl font-bold tracking-[0.12em] text-[#f2d77e]">
              {monogram}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#060608] via-[#060608]/20 to-transparent" />

        {showScrimName && (
          <div className="absolute bottom-3.5 left-4 right-4 z-30">
            <div className="font-serif text-lg font-bold tracking-tight text-[#f7f4ec] drop-shadow">
              {name}
            </div>
            {subtitle && (
              <div className="text-xs font-medium text-[#f2d77e]/90 drop-shadow mt-0.5">
                {subtitle}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden border border-[#d4af37]/30 bg-[#121218] flex items-center justify-center font-serif font-bold text-[#f2d77e]',
        SIZE_MAP[size],
        className
      )}
    >
      {hasPortrait ? (
        <Image
          src={portraitUrl!}
          alt={name}
          fill
          sizes={size === 'lg' ? '80px' : '56px'}
          referrerPolicy="no-referrer"
          className="object-cover object-top"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span
          className="flex h-full w-full items-center justify-center tracking-wider"
          style={{
            background: `radial-gradient(circle at 30% 20%, ${accentHex}33 0%, #121218 75%)`,
          }}
        >
          {monogram}
        </span>
      )}
    </div>
  );
}
