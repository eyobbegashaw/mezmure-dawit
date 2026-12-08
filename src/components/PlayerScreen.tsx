import { CSSProperties } from 'react';
import {
  Heart,
  Pause,
  Play,
  Share2,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
} from 'lucide-react';
import { formatTime } from '../data/mezmurData';
import { AudioPlayerState } from '../hooks/useAudioPlayer';
import { ThemeMode, Track } from '../types';

interface PlayerScreenProps {
  current: Track | null;
  status: AudioPlayerState;
  volume: number;
  isFavorite: boolean;
  themeMode: ThemeMode;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (vol: number) => void;
  onAdjacent: (direction: -1 | 1) => void;
  onToggleFavorite: () => void;
  onShare: () => void;
}

export function PlayerScreen({
  current,
  status,
  volume,
  isFavorite,
  themeMode,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onAdjacent,
  onToggleFavorite,
  onShare,
}: PlayerScreenProps) {
  const isDark = themeMode === 'dark';
  const duration = Math.max(status.duration || 1, 1);
  const currentTime = Math.min(status.currentTime || 0, duration);
  const progressPct = (currentTime / duration) * 100;
  const volumePct = volume * 100;

  const gold = isDark ? '#D6B46E' : '#B58A45';
  const line = isDark ? '#304238' : '#E7E1D5';
  const green = isDark ? '#B7D0B8' : '#244D3B';

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-6 pt-5 pb-10">
      <div className="w-full overflow-hidden rounded-[28px] bg-[#10251F] shadow-xl aspect-[1672/941]">
        <img
          src="/assets/images/each.png"
          alt={current?.title ?? 'መዝሙረ ዳዊት'}
          className="h-full w-full object-cover"
        />
      </div>

      <h2 className="mt-7 text-center text-2xl font-bold">
        {current?.title ?? 'ድምጽ ይምረጡ'}
      </h2>

      {status.error ? (
        <p className="mt-2 text-center text-sm text-[#C56A62]">
          {status.error}
        </p>
      ) : null}

      <div className="mt-7 w-full">
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Seek audio"
          className="mezmur-slider w-full"
          style={
            {
              '--slider-thumb': green,
              background: `linear-gradient(to right, ${gold} ${progressPct}%, ${line} ${progressPct}%)`,
            } as CSSProperties
          }
        />
        <div
          className={`mt-2 flex justify-between text-xs ${
            isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
          }`}
        >
          <span>{formatTime(status.currentTime)}</span>
          <span>{formatTime(status.duration)}</span>
        </div>
      </div>

      <div className="mt-6 flex w-full items-center justify-evenly">
        <button
          type="button"
          onClick={() => onAdjacent(-1)}
          aria-label="Previous track"
          className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-colors ${
            isDark ? 'hover:bg-[#203129]' : 'hover:bg-[#EAE5D8]'
          }`}
        >
          <SkipBack className="h-7 w-7" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={status.playing ? 'Pause' : 'Play'}
          className="flex h-[72px] w-[72px] cursor-pointer items-center justify-center rounded-full bg-[#244D3B] text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          {status.playing ? (
            <Pause className="h-8 w-8 fill-white" />
          ) : (
            <Play className="ml-1 h-8 w-8 fill-white" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onAdjacent(1)}
          aria-label="Next track"
          className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-colors ${
            isDark ? 'hover:bg-[#203129]' : 'hover:bg-[#EAE5D8]'
          }`}
        >
          <SkipForward className="h-7 w-7" />
        </button>
      </div>

      <div className="mt-6 flex w-full items-center gap-3">
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
            isDark ? 'hover:bg-[#203129]' : 'hover:bg-[#EAE5D8]'
          }`}
        >
          <Heart
            className={`h-5 w-5 ${
              isFavorite ? 'fill-[#C56A62] text-[#C56A62]' : 'text-[#C56A62]'
            }`}
          />
        </button>

        <div className="flex flex-1 items-center gap-2.5">
          <Volume1
            className={`h-4 w-4 shrink-0 ${
              isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
            }`}
          />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Volume"
            className="mezmur-slider flex-1"
            style={
              {
                '--slider-thumb': green,
                background: `linear-gradient(to right, ${gold} ${volumePct}%, ${line} ${volumePct}%)`,
              } as CSSProperties
            }
          />
          <Volume2
            className={`h-4 w-4 shrink-0 ${
              isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
            }`}
          />
        </div>

        <button
          type="button"
          onClick={onShare}
          aria-label="Share track"
          className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
            isDark ? 'hover:bg-[#203129]' : 'hover:bg-[#EAE5D8]'
          }`}
        >
          <Share2 className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
