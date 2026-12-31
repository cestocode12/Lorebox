'use client';

import React, { useEffect } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

export default function AppErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError =
    error?.name === 'ChunkLoadError' ||
    error?.message?.includes('ChunkLoadError') ||
    error?.message?.includes('Loading chunk');

  useEffect(() => {
    if (!isChunkError || typeof window === 'undefined') return;
    const key = 'lorebox_chunk_reload_once';
    if (!window.sessionStorage.getItem(key)) {
      window.sessionStorage.setItem(key, '1');
      window.location.reload();
    }
  }, [isChunkError]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#060608] px-6 text-center text-[#f7f4ec]">
      <div className="max-w-md space-y-5 rounded-3xl border border-[#d4af37]/25 bg-[#0d0d13] p-8 shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d4af37]/35 bg-[#1a150c] text-[#f2d77e]">
          <Sparkles className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-xl font-bold text-[#f7f4ec]">
            {isChunkError ? 'Refreshing LoreBox Sanctum' : 'Unexpected Sanctum Interruption'}
          </h1>
          <p className="text-sm leading-relaxed text-[#b7b0a0]">
            {isChunkError
              ? 'A fresh bundle update was detected. Reload to restore your chronicle seamlessly.'
              : error?.message || 'Something interrupted the current view. Your local saves remain intact.'}
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.sessionStorage.removeItem('lorebox_chunk_reload_once');
                window.location.reload();
              } else {
                reset();
              }
            }}
            className="lb-gold-btn inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Reload Sanctum
          </button>
        </div>
      </div>
    </div>
  );
}
