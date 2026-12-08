import { ArrowRight, BookOpen, Download, Headphones, Sparkles } from 'lucide-react';
import { ThemeMode } from '../types';

interface WelcomeScreenProps {
  step: number;
  fontSize: number;
  themeMode: ThemeMode;
  canInstall?: boolean;
  onInstall?: () => void;
  onNext: () => void;
  onSkip: () => void;
}

const STEP_TITLES = ['በልሳነ ግዕዝ', 'ለአጠቃቀም ምቹ', 'ያለ Internet ያዳምጡ'];
const STEP_DESCRIPTIONS = [
  'የ፯ቱ ዕለታት መዝሙሮች ያካተተ',
  'በቀላሉ የተደራጀ ስለሆነ በቀላል እና በፍጥነት መጠቀም ይችላሉ',
  'በሁሉም ቦታ ያለ ዳታ/ኢንተርኔት የሚሰራ መተግበሪያ',
];
const STEP_ICONS = [BookOpen, Sparkles, Headphones];

export function WelcomeScreen({
  step,
  fontSize,
  themeMode,
  canInstall = false,
  onInstall,
  onNext,
  onSkip,
}: WelcomeScreenProps) {
  const isDark = themeMode === 'dark';

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDark ? 'bg-[#101A16] text-[#F2EBDD]' : 'bg-[#F6F3EC] text-[#20352C]'
      }`}
    >
      {/* Mobile: 3-step onboarding */}
      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-10 text-center md:hidden">
        <div className="flex w-full max-w-md flex-col items-center">
          <img
            src="/assets/images/icon.png"
            alt="መዝሙረ ዳዊት"
            className="h-32 w-32 rounded-[34px] object-cover shadow-lg"
          />

          <h1 className="mt-6 text-3xl font-bold tracking-tight">መዝሙረ ዳዊት</h1>
          <p
            className={`mt-2 ${isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'}`}
            style={{ fontSize: `${fontSize}px` }}
          >
            የቅዱስ ዳዊት መዝሙሮች
          </p>

          <div
            className={`my-6 h-px w-20 ${
              isDark ? 'bg-[#D6B46E]' : 'bg-[#B58A45]'
            }`}
          />

          <h2 className="mb-2.5 text-xl font-bold">{STEP_TITLES[step]}</h2>
          <p
            className={`max-w-sm leading-relaxed ${
              isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
            }`}
            style={{ fontSize: `${fontSize}px` }}
          >
            {STEP_DESCRIPTIONS[step]}
          </p>

          <div className="mt-7 flex items-center gap-2">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === step
                    ? `w-6 ${isDark ? 'bg-[#D6B46E]' : 'bg-[#B58A45]'}`
                    : `w-2 ${isDark ? 'bg-[#304238]' : 'bg-[#E7E1D5]'}`
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onNext}
            className="mt-8 flex h-[54px] w-[85%] max-w-xs cursor-pointer items-center justify-center gap-2.5 rounded-[17px] bg-[#244D3B] px-6 font-bold text-white shadow-md transition-opacity hover:opacity-95"
          >
            <span className="text-base">{step < 2 ? 'ቀጥል' : 'ጀምር'}</span>
            <ArrowRight className="h-5 w-5" />
          </button>

          {canInstall && onInstall ? (
            <button
              type="button"
              onClick={onInstall}
              className={`mt-3 flex h-12 w-[85%] max-w-xs cursor-pointer items-center justify-center gap-2 rounded-[15px] border px-5 text-sm font-bold transition-colors ${
                isDark
                  ? 'border-[#D6B46E] text-[#D6B46E] hover:bg-[#203129]'
                  : 'border-[#244D3B] text-[#244D3B] hover:bg-[#EAE5D8]'
              }`}
            >
              <Download className="h-4 w-4" />
              <span>መተግበሪያውን ጫን</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onSkip}
            className={`mt-2 cursor-pointer px-4 py-3 text-sm transition-colors ${
              isDark
                ? 'text-[#A7B0A7] hover:text-[#F2EBDD]'
                : 'text-[#7D857D] hover:text-[#20352C]'
            }`}
          >
            ዝለል
          </button>

          <p
            className={`mt-3 text-[10px] ${
              isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
            }`}
          >
            get from{' '}
            <a
              href="https://eathebook.org"
              target="_blank"
              rel="noopener noreferrer"
              className={`underline ${
                isDark ? 'text-[#D6B46E]' : 'text-[#B58A45]'
              }`}
            >
              https://eathebook.org
            </a>
          </p>
        </div>
      </div>

      {/* Desktop: Advanced Hero Welcome Page (no onboarding steps) */}
      <div className="hidden min-h-screen items-center justify-center px-8 py-12 md:flex">
        <div
          className={`grid w-full max-w-5xl grid-cols-12 items-center gap-10 rounded-[32px] border p-10 shadow-2xl transition-colors ${
            isDark
              ? 'border-[#304238] bg-[#192720]'
              : 'border-[#E7E1D5] bg-[#FFFEFA]'
          }`}
        >
          {/* Left: Brand, Highlights & Action */}
          <div className="col-span-6 flex flex-col items-start">
            <div className="flex items-center gap-4">
              <img
                src="/assets/images/icon.png"
                alt="መዝሙረ ዳዊት"
                className="h-20 w-20 rounded-[22px] object-cover shadow-md"
              />
              <div>
                <h1 className="text-4xl font-bold tracking-tight">
                  መዝሙረ ዳዊት
                </h1>
                <p
                  className={`mt-1 ${
                    isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
                  }`}
                  style={{ fontSize: `${fontSize}px` }}
                >
                  የቅዱስ ዳዊት መዝሙሮች
                </p>
              </div>
            </div>

            <div
              className={`my-7 h-px w-28 ${
                isDark ? 'bg-[#D6B46E]' : 'bg-[#B58A45]'
              }`}
            />

            <div className="w-full space-y-3">
              {STEP_TITLES.map((title, idx) => {
                const Icon = STEP_ICONS[idx];
                return (
                  <div
                    key={title}
                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition-colors ${
                      isDark
                        ? 'border-[#304238] bg-[#203129]'
                        : 'border-[#E7E1D5] bg-[#F6F3EC]/70'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isDark
                          ? 'bg-[#293A30] text-[#D6B46E]'
                          : 'bg-[#EAE5D8] text-[#B58A45]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold">{title}</h2>
                      <p
                        className={`mt-0.5 text-sm leading-relaxed ${
                          isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
                        }`}
                      >
                        {STEP_DESCRIPTIONS[idx]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex w-full items-center gap-3">
              <button
                type="button"
                onClick={onSkip}
                className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-3 rounded-[18px] bg-[#244D3B] px-8 text-lg font-bold text-white shadow-lg transition-all hover:scale-[1.01] hover:bg-[#1e4031] active:scale-[0.99]"
              >
                <span>ጀምር</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              {canInstall && onInstall ? (
                <button
                  type="button"
                  onClick={onInstall}
                  className={`flex h-14 cursor-pointer items-center justify-center gap-2 rounded-[18px] border px-5 text-sm font-bold transition-colors ${
                    isDark
                      ? 'border-[#D6B46E] text-[#D6B46E] hover:bg-[#203129]'
                      : 'border-[#244D3B] text-[#244D3B] hover:bg-[#EAE5D8]'
                  }`}
                >
                  <Download className="h-4 w-4" />
                  <span>ጫን</span>
                </button>
              ) : null}
            </div>

            <p
              className={`mt-4 text-xs ${
                isDark ? 'text-[#A7B0A7]' : 'text-[#7D857D]'
              }`}
            >
              get from{' '}
              <a
                href="https://eathebook.org"
                target="_blank"
                rel="noopener noreferrer"
                className={`underline ${
                  isDark ? 'text-[#D6B46E]' : 'text-[#B58A45]'
                }`}
              >
                https://eathebook.org
              </a>
            </p>
          </div>

          {/* Right: Visual Artwork Showcase */}
          <div className="col-span-6">
            <div className="relative overflow-hidden rounded-[28px] border border-[#D7C18A]/50 bg-[#10251F] shadow-xl">
              <img
                src="/assets/images/main.png"
                alt="መዝሙረ ዳዊት"
                className="aspect-[1672/941] w-full object-cover"
              />
              <div className="bg-gradient-to-t from-[#10251F]/90 via-[#10251F]/40 to-transparent p-6 text-[#F7EBD0]">
                <div className="flex items-center gap-4">
                  <img
                    src="/assets/images/each.png"
                    alt="መዝሙር"
                    className="h-16 w-28 rounded-xl border border-[#D7C18A]/60 object-cover shadow"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#D6B46E]">
                      ፯ቱ ዕለታት • ፲፯ ክፍሎች
                    </p>
                    <p className="mt-1 text-xs text-[#E7E1D5]/90">
                      ከመዝሙር ፩ እስከ መዝሙር ፻፶ እና መሃልየ ሰሎሞን፣ ነቢያት
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
