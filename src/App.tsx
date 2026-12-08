import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Drawer } from './components/Drawer';
import { Header } from './components/Header';
import { MiniPlayer } from './components/MiniPlayer';
import { PlayerScreen } from './components/PlayerScreen';
import { TrackRow } from './components/TrackRow';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  DAYS,
  SECTIONS,
  formatSectionRange,
  getTrackAudioUrl,
  makeFiles,
  makeTrack,
  toGeez,
} from './data/mezmurData';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { usePwaInstall } from './hooks/usePwaInstall';
import { SavedSettings, ScreenName, ThemeMode, Track } from './types';

const STORAGE_KEY = 'mezmure-settings';

function loadSavedSettings(): Partial<SavedSettings> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<SavedSettings>) : {};
  } catch {
    return {};
  }
}

export function App() {
  const initial = useMemo(() => loadSavedSettings(), []);
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    initial.theme === 'dark' ? 'dark' : 'light'
  );
  const [fontSize, setFontSize] = useState<number>(initial.fontSize || 17);
  const [favorites, setFavorites] = useState<string[]>(initial.favorites || []);
  const [screen, setScreen] = useState<ScreenName>('welcome');
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [dayId, setDayId] = useState(DAYS[0].id);
  const [section, setSection] = useState(SECTIONS[0].id);
  const [current, setCurrent] = useState<Track | null>(null);
  const [volume, setVolume] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isDark = themeMode === 'dark';

  useEffect(() => {
    try {
      const payload: SavedSettings = { theme: themeMode, fontSize, favorites };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [themeMode, fontSize, favorites]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const dayInfo = useMemo(
    () => DAYS.find((d) => d.id === dayId) ?? DAYS[0],
    [dayId]
  );

  const daySections = useMemo(
    () =>
      dayInfo.sectionIds
        .map((id) => SECTIONS.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [dayInfo]
  );

  const sectionInfo = useMemo(
    () => SECTIONS.find((s) => s.id === section) ?? SECTIONS[0],
    [section]
  );

  const tracks = useMemo(
    () => makeFiles(section).map((name) => makeTrack(section, name)),
    [section]
  );

  const { status, loadAndPlay, togglePlay, stop, seekTo, setVolume: applyVolume } =
    useAudioPlayer(volume);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const startTrack = useCallback(
    async (track: Track) => {
      const src = getTrackAudioUrl(track.id);
      setCurrent(track);
      setScreen('player');
      await loadAndPlay(src, volume);
    },
    [loadAndPlay, volume]
  );

  const playAdjacent = useCallback(
    (direction: -1 | 1) => {
      if (!current) return;
      const list = makeFiles(current.section).map((name) =>
        makeTrack(current.section, name)
      );
      const idx = list.findIndex((t) => t.id === current.id);
      const next = list[idx + direction];
      if (next) {
        void startTrack(next);
      }
    },
    [current, startTrack]
  );

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id]
    );
  }, []);

  const stopTrack = useCallback(() => {
    stop();
    setCurrent(null);
  }, [stop]);

  const handleVolumeChange = useCallback(
    (v: number) => {
      setVolume(v);
      applyVolume(v);
    },
    [applyVolume]
  );

  const shareTrack = useCallback(async () => {
    if (!current) return;
    const shareText = `መዝሙረ ዳዊት - ${current.title}`;
    const shareUrl = `${window.location.origin}${getTrackAudioUrl(current.id)}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'መዝሙረ ዳዊት',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        showToast('ሊንኩ ተቀድቷል።');
      } catch {
        showToast(shareText);
      }
    } else {
      showToast(shareText);
    }
  }, [current, showToast]);

  const showMini = Boolean(current) && screen !== 'player' && screen !== 'welcome';

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        step={onboardingStep}
        fontSize={fontSize}
        themeMode={themeMode}
        canInstall={canInstall}
        onInstall={() => void promptInstall()}
        onNext={() => {
          if (onboardingStep < 2) {
            setOnboardingStep((s) => s + 1);
          } else {
            setScreen('home');
          }
        }}
        onSkip={() => setScreen('home')}
      />
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDark ? 'bg-[#101A16] text-[#F2EBDD]' : 'bg-[#F6F3EC] text-[#20352C]'
      }`}
    >
      {screen === 'home' ? (
        <>
          <Header
            title="መዝሙረ ዳዊት"
            back={false}
            themeMode={themeMode}
            canInstall={canInstall}
            onInstall={() => void promptInstall()}
            onOpenDrawer={() => setDrawerOpen(true)}
          />
          <main className="mx-auto w-full max-w-2xl px-4 pt-5 pb-28">
            <div className="mb-6 overflow-hidden rounded-[26px] bg-[#10251F] shadow-md aspect-[1672/941]">
              <img
                src="/assets/images/main.png"
                alt="መዝሙረ ዳዊት"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-bold">ዕለታት</h2>
            </div>

            <div className="space-y-2.5">
              {DAYS.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDayId(d.id);
                    setScreen('day');
                  }}
                  className={`flex min-h-[68px] w-full cursor-pointer items-center gap-3.5 rounded-2xl border px-3.5 py-3 text-left transition-all ${
                    isDark
                      ? 'border-[#304238] bg-[#203129] hover:border-[#D6B46E]/60 hover:bg-[#25382F]'
                      : 'border-[#E7E1D5] bg-white hover:border-[#B58A45]/60 hover:bg-[#FFFEFA]'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold ${
                      isDark
                        ? 'bg-[#293A30] text-[#D6B46E]'
                        : 'bg-[#EAE5D8] text-[#B58A45]'
                    }`}
                  >
                    {toGeez(i + 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className="font-bold"
                      style={{ fontSize: `${fontSize + 1}px` }}
                    >
                      {d.title}
                    </p>
                    <p
                      className={`mt-0.5 truncate text-xs ${
                        isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
                      }`}
                    >
                      {d.sectionIds
                        .map((id) => SECTIONS.find((s) => s.id === id)?.title)
                        .filter(Boolean)
                        .join(' ፣ ')}
                    </p>
                  </div>
                  <ChevronRight
                    className={`h-5 w-5 shrink-0 ${
                      isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </main>
        </>
      ) : null}

      {screen === 'day' ? (
        <>
          <Header
            title={dayInfo.title}
            themeMode={themeMode}
            onBack={() => setScreen('home')}
            onOpenDrawer={() => setDrawerOpen(true)}
          />
          <main className="mx-auto w-full max-w-2xl space-y-2.5 px-4 pt-5 pb-28">
            {daySections.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSection(s.id);
                  setScreen('section');
                }}
                className={`flex min-h-[68px] w-full cursor-pointer items-center gap-3.5 rounded-2xl border px-3.5 py-3 text-left transition-all ${
                  isDark
                    ? 'border-[#304238] bg-[#203129] hover:border-[#D6B46E]/60 hover:bg-[#25382F]'
                    : 'border-[#E7E1D5] bg-white hover:border-[#B58A45]/60 hover:bg-[#FFFEFA]'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold ${
                    isDark
                      ? 'bg-[#293A30] text-[#D6B46E]'
                      : 'bg-[#EAE5D8] text-[#B58A45]'
                  }`}
                >
                  {toGeez(i + 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="font-bold"
                    style={{ fontSize: `${fontSize + 1}px` }}
                  >
                    {s.title}
                  </p>
                  <p
                    className={`mt-0.5 text-xs ${
                      isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
                    }`}
                  >
                    {formatSectionRange(s.id)}
                  </p>
                </div>
                <ChevronRight
                  className={`h-5 w-5 shrink-0 ${
                    isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
                  }`}
                />
              </button>
            ))}
          </main>
        </>
      ) : null}

      {screen === 'section' ? (
        <>
          <Header
            title={sectionInfo.title}
            themeMode={themeMode}
            onBack={() => setScreen('day')}
            onOpenDrawer={() => setDrawerOpen(true)}
          />
          <main className="mx-auto w-full max-w-2xl space-y-2.5 px-4 pt-5 pb-28">
            {tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                isFavorite={favorites.includes(track.id)}
                isPlayingCurrent={current?.id === track.id}
                fontSize={fontSize}
                themeMode={themeMode}
                onPlay={startTrack}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </main>
        </>
      ) : null}

      {screen === 'player' ? (
        <>
          <Header
            title={
              current
                ? `${SECTIONS.find((s) => s.id === current.section)?.title ?? ''}>${current.title}`
                : 'መዝሙረ ዳዊት'
            }
            themeMode={themeMode}
            onBack={() => setScreen(current?.section ? 'section' : 'home')}
            onOpenDrawer={() => setDrawerOpen(true)}
          />
          <PlayerScreen
            current={current}
            status={status}
            volume={volume}
            isFavorite={current ? favorites.includes(current.id) : false}
            themeMode={themeMode}
            onTogglePlay={() => void togglePlay()}
            onSeek={seekTo}
            onVolumeChange={handleVolumeChange}
            onAdjacent={playAdjacent}
            onToggleFavorite={() => current && toggleFavorite(current.id)}
            onShare={() => void shareTrack()}
          />
        </>
      ) : null}

      {screen === 'favorites' ? (
        <>
          <Header
            title="የወደድኳቸው"
            themeMode={themeMode}
            onBack={() => setScreen('home')}
            onOpenDrawer={() => setDrawerOpen(true)}
          />
          <main className="mx-auto w-full max-w-2xl space-y-2.5 px-4 pt-5 pb-28">
            {favorites.length === 0 ? (
              <p
                className={`mt-16 text-center ${
                  isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
                }`}
                style={{ fontSize: `${fontSize}px` }}
              >
                ገና Favorite ያደረግከው ድምጽ የለም።
              </p>
            ) : (
              favorites.map((id) => {
                const [sid, name] = id.split('/');
                if (!sid || !name) return null;
                return (
                  <TrackRow
                    key={id}
                    track={makeTrack(sid, name)}
                    isFavorite
                    isPlayingCurrent={current?.id === id}
                    fontSize={fontSize}
                    themeMode={themeMode}
                    onPlay={startTrack}
                    onToggleFavorite={toggleFavorite}
                  />
                );
              })
            )}
          </main>
        </>
      ) : null}

      {current ? (
        <MiniPlayer
          current={current}
          playing={status.playing}
          volume={volume}
          isFavorite={favorites.includes(current.id)}
          visible={showMini}
          themeMode={themeMode}
          onTogglePlay={() => void togglePlay()}
          onStop={stopTrack}
          onOpenPlayer={() => setScreen('player')}
          onToggleFavorite={() => toggleFavorite(current.id)}
          onVolumeChange={handleVolumeChange}
          onShare={() => void shareTrack()}
        />
      ) : null}

      <Drawer
        open={drawerOpen}
        screen={screen}
        themeMode={themeMode}
        fontSize={fontSize}
        canInstall={canInstall}
        isInstalled={isInstalled}
        onClose={() => setDrawerOpen(false)}
        onNavigate={(next) => {
          setDrawerOpen(false);
          setScreen(next);
        }}
        onToggleTheme={(dark) => setThemeMode(dark ? 'dark' : 'light')}
        onFontSizeChange={setFontSize}
        onInstall={() => void promptInstall()}
      />

      {toast ? (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#244D3B] px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

export default App;
