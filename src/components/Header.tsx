import { ArrowLeft, Download, Menu } from 'lucide-react';
import { ThemeMode } from '../types';

interface HeaderProps {
  title: string;
  back?: boolean;
  onBack?: () => void;
  onOpenDrawer: () => void;
  themeMode: ThemeMode;
  canInstall?: boolean;
  onInstall?: () => void;
}

export function Header({
  title,
  back = true,
  onBack,
  onOpenDrawer,
  themeMode,
  canInstall = false,
  onInstall,
}: HeaderProps) {
  const isDark = themeMode === 'dark';

  return (
    <header
      className={`sticky top-0 z-20 flex h-16 items-center gap-3 border-b px-4 backdrop-blur-md transition-colors ${
        isDark
          ? 'border-[#304238] bg-[#101A16]/95 text-[#F2EBDD]'
          : 'border-[#E7E1D5] bg-[#F6F3EC]/95 text-[#20352C]'
      }`}
    >
      {back ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer ${
            isDark ? 'hover:bg-[#203129]' : 'hover:bg-[#EAE5D8]'
          }`}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      ) : (
        <img
          src="/assets/images/icon.png"
          alt="መዝሙረ ዳዊት"
          className="h-10 w-10 rounded-xl object-cover shadow-sm"
        />
      )}

      <h1 className="min-w-0 flex-1 truncate text-lg font-bold sm:text-xl">
        {title}
      </h1>

      {canInstall && onInstall ? (
        <button
          type="button"
          onClick={onInstall}
          aria-label="Install app"
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#244D3B] px-3 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <Download className="h-3.5 w-3.5" />
          <span>ጫን</span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open menu"
        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer ${
          isDark ? 'hover:bg-[#203129]' : 'hover:bg-[#EAE5D8]'
        }`}
      >
        <Menu className="h-6 w-6" />
      </button>
    </header>
  );
}
