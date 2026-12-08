import { Heart, Music, PlayCircle } from 'lucide-react';
import { ThemeMode, Track } from '../types';

interface TrackRowProps {
  track: Track;
  isFavorite: boolean;
  isPlayingCurrent: boolean;
  fontSize: number;
  themeMode: ThemeMode;
  onPlay: (track: Track) => void;
  onToggleFavorite: (id: string) => void;
}

export function TrackRow({
  track,
  isFavorite,
  isPlayingCurrent,
  fontSize,
  themeMode,
  onPlay,
  onToggleFavorite,
}: TrackRowProps) {
  const isDark = themeMode === 'dark';

  return (
    <div
      onClick={() => onPlay(track)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPlay(track);
        }
      }}
      className={`group flex min-h-[68px] cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition-all ${
        isPlayingCurrent
          ? isDark
            ? 'border-[#D6B46E] bg-[#293A30]'
            : 'border-[#B58A45] bg-[#EAE5D8]/70'
          : isDark
            ? 'border-[#304238] bg-[#203129] hover:border-[#D6B46E]/60 hover:bg-[#25382F]'
            : 'border-[#E7E1D5] bg-white hover:border-[#B58A45]/60 hover:bg-[#FFFEFA]'
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          isDark ? 'bg-[#293A30]' : 'bg-[#EAE5D8]'
        }`}
      >
        <Music
          className={`h-4 w-4 ${isDark ? 'text-[#D6B46E]' : 'text-[#B58A45]'}`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-bold ${
            isDark ? 'text-[#F2EBDD]' : 'text-[#20352C]'
          }`}
          style={{ fontSize: `${fontSize}px` }}
        >
          {track.title}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(track.id);
        }}
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
          isDark ? 'hover:bg-[#304238]' : 'hover:bg-[#EAE5D8]'
        }`}
      >
        <Heart
          className={`h-5 w-5 transition-colors ${
            isFavorite
              ? 'fill-[#C56A62] text-[#C56A62]'
              : isDark
                ? 'text-[#A7B0A7]'
                : 'text-[#7D857D]'
          }`}
        />
      </button>

      <PlayCircle
        className={`h-6 w-6 shrink-0 transition-transform group-hover:scale-105 ${
          isDark ? 'text-[#B7D0B8]' : 'text-[#244D3B]'
        }`}
      />
    </div>
  );
}
