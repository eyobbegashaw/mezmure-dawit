import { CSSProperties, useState } from 'react';
import {
  Heart,
  Pause,
  Play,
  Share2,
  Square,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ThemeMode, Track } from '../types';

interface MiniPlayerProps {
  current: Track;
  playing: boolean;
  volume: number;
  isFavorite: boolean;
  visible: boolean;
  themeMode: ThemeMode;
  onTogglePlay: () => void;
  onStop: () => void;
  onOpenPlayer: () => void;
  onToggleFavorite: () => void;
  onVolumeChange: (vol: number) => void;
  onShare: () => void;
}

export function MiniPlayer({
  current,
  playing,
  volume,
  isFavorite,
  visible,
  themeMode,
  onTogglePlay,
  onStop,
  onOpenPlayer,
  onToggleFavorite,
  onVolumeChange,
  onShare,
}: MiniPlayerProps) {
  const [showVolume, setShowVolume] = useState(false);
  const gold = themeMode === 'dark' ? '#D6B46E' : '#B58A45';
  const volumePct = volume * 100;

  if (!visible) return null;

  return (
    <div className="fixed inset-x-3.5 bottom-3.5 z-30 mx-auto max-w-2xl overflow-hidden rounded-[22px] border border-[#D7C18A]/60 shadow-2xl transition-all">
      <img
        src="/assets/images/each.png"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="relative bg-[#10251F]/75 px-3 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={playing ? 'Pause' : 'Play'}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D7C18A]/55 bg-[#244D3B] text-white transition-transform hover:scale-105"
            >
              {playing ? (
                <Pause className="h-4 w-4 fill-white" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-white" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowVolume(false);
                onStop();
              }}
              aria-label="Stop"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F7EBD0] transition-colors hover:bg-white/10"
            >
              <Square className="h-4 w-4 fill-[#F7EBD0]" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenPlayer}
            className="min-w-0 flex-1 cursor-pointer px-1 text-right"
          >
            <p className="truncate text-sm font-bold text-[#F7EBD0]">
              {current.title}
            </p>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label="Toggle favorite"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/10"
            >
              <Heart
                className={`h-4 w-4 ${
                  isFavorite
                    ? 'fill-[#FF8A80] text-[#FF8A80]'
                    : 'text-[#F7EBD0]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setShowVolume((v) => !v)}
              aria-label="Toggle volume slider"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/10"
              style={{ color: showVolume ? gold : '#F7EBD0' }}
            >
              {volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onShare}
              aria-label="Share"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F7EBD0] transition-colors hover:bg-white/10"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showVolume ? (
          <div className="mt-2 flex items-center gap-2 border-t border-white/20 pt-2">
            <Volume1 className="h-4 w-4 text-[#D8E1D6]" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Mini player volume"
              className="mezmur-slider flex-1"
              style={
                {
                  '--slider-thumb': '#F7EBD0',
                  background: `linear-gradient(to right, ${gold} ${volumePct}%, rgba(255,255,255,0.3) ${volumePct}%)`,
                } as CSSProperties
              }
            />
            <Volume2 className="h-4 w-4 text-[#D8E1D6]" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
