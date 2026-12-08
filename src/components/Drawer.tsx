import { CSSProperties } from 'react';
import { CheckCircle2, Download, Heart, Home, X } from 'lucide-react';
import { ScreenName, ThemeMode } from '../types';

interface DrawerProps {
  open: boolean;
  screen: ScreenName;
  themeMode: ThemeMode;
  fontSize: number;
  canInstall: boolean;
  isInstalled: boolean;
  onClose: () => void;
  onNavigate: (screen: ScreenName) => void;
  onToggleTheme: (dark: boolean) => void;
  onFontSizeChange: (size: number) => void;
  onInstall: () => void;
}

export function Drawer({
  open,
  screen,
  themeMode,
  fontSize,
  canInstall,
  isInstalled,
  onClose,
  onNavigate,
  onToggleTheme,
  onFontSizeChange,
  onInstall,
}: DrawerProps) {
  if (!open) return null;

  const isDark = themeMode === 'dark';
  const gold = isDark ? '#D6B46E' : '#B58A45';
  const line = isDark ? '#304238' : '#E7E1D5';
  const green = isDark ? '#B7D0B8' : '#244D3B';
  const fontPct = ((fontSize - 13) / (25 - 13)) * 100;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity"
      />

      <aside
        className={`relative z-10 flex h-full w-[310px] max-w-[85vw] flex-col border-l shadow-2xl ${
          isDark
            ? 'border-[#304238] bg-[#192720] text-[#F2EBDD]'
            : 'border-[#E7E1D5] bg-[#FFFEFA] text-[#20352C]'
        }`}
      >
        <div
          className={`flex h-16 items-center gap-3 border-b px-4 ${
            isDark ? 'border-[#304238]' : 'border-[#E7E1D5]'
          }`}
        >
          <img
            src="/assets/images/icon.png"
            alt="መዝሙረ ዳዊት"
            className="h-9 w-9 rounded-xl object-cover"
          />
          <span className="flex-1 text-lg font-bold">መዝሙረ ዳዊት</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-colors ${
              isDark ? 'hover:bg-[#203129]' : 'hover:bg-[#EAE5D8]'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 pb-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left font-bold transition-colors ${
              screen === 'home'
                ? isDark
                  ? 'border-[#D6B46E] bg-[#293A30]'
                  : 'border-[#B58A45] bg-[#EAE5D8]'
                : isDark
                  ? 'border-[#304238] bg-[#203129] hover:bg-[#293A30]/70'
                  : 'border-[#E7E1D5] bg-white hover:bg-[#EAE5D8]/40'
            }`}
          >
            <Home
              className="h-5 w-5"
              style={{ color: screen === 'home' ? gold : green }}
            />
            <span>መነሻ</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('favorites')}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left font-bold transition-colors ${
              screen === 'favorites'
                ? isDark
                  ? 'border-[#D6B46E] bg-[#293A30]'
                  : 'border-[#B58A45] bg-[#EAE5D8]'
                : isDark
                  ? 'border-[#304238] bg-[#203129] hover:bg-[#293A30]/70'
                  : 'border-[#E7E1D5] bg-white hover:bg-[#EAE5D8]/40'
            }`}
          >
            <Heart
              className="h-5 w-5"
              style={{ color: screen === 'favorites' ? gold : '#C56A62' }}
            />
            <span>የወደድኳቸው</span>
          </button>

          <div
            className={`rounded-2xl border p-3.5 ${
              isDark
                ? 'border-[#304238] bg-[#203129]'
                : 'border-[#E7E1D5] bg-white'
            }`}
          >
            <h3 className="font-bold">የመልክ ሁኔታ</h3>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="text-sm">Dark Mode</span>
              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                onClick={() => onToggleTheme(!isDark)}
                className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors ${
                  isDark ? 'bg-[#D6B46E]' : 'bg-[#E7E1D5]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    isDark ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-3.5 ${
              isDark
                ? 'border-[#304238] bg-[#203129]'
                : 'border-[#E7E1D5] bg-white'
            }`}
          >
            <h3 className="font-bold">የፊደላት መጠን</h3>
            <p
              className={`mt-1.5 text-xs ${
                isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
              }`}
            >
              አሁን ያለው፦ {fontSize}
            </p>
            <input
              type="range"
              min={13}
              max={25}
              step={1}
              value={fontSize}
              onChange={(e) => onFontSizeChange(Number(e.target.value))}
              aria-label="Font size"
              className="mezmur-slider my-3 w-full"
              style={
                {
                  '--slider-thumb': green,
                  background: `linear-gradient(to right, ${gold} ${fontPct}%, ${line} ${fontPct}%)`,
                } as CSSProperties
              }
            />
            <p style={{ fontSize: `${fontSize}px` }}>
              ይህ የአማርኛ ጽሑፍ ናሙና ነው።
            </p>
          </div>

          <div
            className={`rounded-2xl border p-3.5 ${
              isDark
                ? 'border-[#304238] bg-[#203129]'
                : 'border-[#E7E1D5] bg-white'
            }`}
          >
            <h3 className="font-bold">ስለ</h3>
            <p
              className={`mt-1.5 text-xs leading-relaxed ${
                isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
              }`}
            >
              ያለ internet የሚሰራ እና የድምጽ ፋይሎችን ከ{' '}
              <a
                href="https://eathebook.org"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
                style={{ color: gold }}
              >
                https://eathebook.org
              </a>{' '}
              የተወሰደ እና ለአጠቃቀም እንዲመች ታስቦ የተሰራ መተግበሪያ ነው።
            </p>
          </div>

          <div
            className={`rounded-2xl border p-3.5 ${
              isDark
                ? 'border-[#304238] bg-[#203129]'
                : 'border-[#E7E1D5] bg-white'
            }`}
          >
            <h3 className="font-bold">ስለ አልሚው</h3>
            <p className="mt-1.5 text-sm">ዲ/ን ኢዮብ በጋሻው</p>
          </div>

          {canInstall ? (
            <button
              type="button"
              onClick={onInstall}
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[#244D3B] p-3.5 font-bold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <Download className="h-5 w-5" />
              <span>መተግበሪያውን ጫን (Install App)</span>
            </button>
          ) : isInstalled ? (
            <div
              className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-sm font-bold ${
                isDark
                  ? 'border-[#304238] bg-[#203129] text-[#B7D0B8]'
                  : 'border-[#E7E1D5] bg-white text-[#244D3B]'
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>መተግበሪያው ተጭኗል</span>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
