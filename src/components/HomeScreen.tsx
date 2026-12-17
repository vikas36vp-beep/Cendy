import React from 'react';
import {
  Gift,
  Globe,
  HelpCircle,
  Map as MapIcon,
  Music,
  Play,
  Share2,
  Sparkles,
  Star,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { PlayerProgress, Screen } from '../types/game';
import { CHAPTERS, TRANSLATIONS } from '../i18n/translations';
import { CandyPiece } from './CandyPiece';

interface HomeScreenProps {
  profile: PlayerProgress;
  onNavigate: (screen: Screen) => void;
  onPlayLevel: (level: number) => void;
  onToggleLanguage: () => void;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onClaimDailyGift: () => void;
  onClaimChest: () => void;
  onShareRecord: () => void;
  onOpenGuide: () => void;
  onWatchAdCoins?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  onNavigate,
  onPlayLevel,
  onToggleLanguage,
  onToggleMusic,
  onToggleSound,
  onClaimDailyGift,
  onClaimChest,
  onShareRecord,
  onOpenGuide,
  onWatchAdCoins,
}) => {
  const t = TRANSLATIONS[profile.language];
  const today = new Date().toLocaleDateString('en-CA');
  const canSpin = profile.lastSpinDate !== today;
  const canDailyGift = profile.lastDailyGiftDate !== today;
  const canChest = profile.lastChestDate !== today;

  const currentChapter =
    CHAPTERS.find((c) => profile.highestLevel >= c.start && profile.highestLevel <= c.end) ||
    CHAPTERS[CHAPTERS.length - 1];

  const totalStars = Object.values(profile.levelStars).reduce((sum, s) => sum + s, 0);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-5 sm:py-8 space-y-6">
      {/* Clean Header Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 bg-[#2c1453]/85 border border-white/15 rounded-2xl px-4 py-3.5 shadow-lg">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 rounded-xl pr-2"
        >
          <span className="w-11 h-11 rounded-xl bg-purple-950/90 border border-white/20 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform">
            {profile.avatar}
          </span>
          <div>
            <div className="text-xs text-purple-200/80">{t.welcomeBack}</div>
            <div className="font-display text-lg font-extrabold text-white leading-tight truncate max-w-[160px] sm:max-w-[220px]">
              {profile.name}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-amber-300" />
            <span>{profile.language === 'en' ? 'हिंदी' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              profile.musicOn
                ? 'bg-teal-400/20 border-teal-300/40 text-teal-100'
                : 'bg-white/10 border-white/15 text-purple-200/75'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{profile.musicOn ? t.musicOn : t.musicOff}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              profile.soundOn
                ? 'bg-amber-400/20 border-amber-300/40 text-amber-100'
                : 'bg-white/10 border-white/15 text-purple-200/75'
            }`}
          >
            {profile.soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{profile.soundOn ? t.soundOn : t.soundOff}</span>
          </button>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-amber-200 to-amber-400 text-[#4c1d43] font-display font-black text-sm tabular-nums shadow-[0_3px_0_#b45309]">
            <span aria-hidden="true">🪙</span>
            <span>{profile.coins.toLocaleString()}</span>
          </div>
        </div>
      </header>

      {/* Main Content Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Hero Play Card */}
        <section className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#6d32a8] via-[#4c2080] to-[#2e1257] border border-white/25 p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="text-xs font-semibold text-purple-100/90 flex items-center gap-2">
              <span>{currentChapter.emoji}</span>
              <span>{profile.language === 'hi' ? currentChapter.hi : currentChapter.en}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {t.levelLabel} {profile.highestLevel} / 100
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200 tabular-nums">
              <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
              <span>{totalStars}</span>
            </div>
          </div>

          <div className="my-2 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-14 h-14 animate-bob">
                <CandyPiece candy={{ id: 'h1', color: 'red', shape: 'heart', special: 'none' }} />
              </div>
              <div className="w-16 h-16">
                <CandyPiece candy={{ id: 'h2', color: 'green', shape: 'hex', special: 'striped_h' }} />
              </div>
              <div className="w-14 h-14 animate-bob">
                <CandyPiece candy={{ id: 'h3', color: 'purple', shape: 'round', special: 'bomb' }} />
              </div>
            </div>

            <div className="text-center sm:text-left">
              <h1 className="font-display text-3xl sm:text-4xl font-black text-amber-200 leading-tight text-balance">
                {t.readyToCrush}
              </h1>
              <p className="mt-2 text-sm text-purple-100/85 leading-relaxed max-w-md">{t.heroDesc}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onPlayLevel(profile.highestLevel)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-base px-8 py-4 shadow-[0_5px_0_#b45309] active:translate-y-0.5 active:shadow-[0_2px_0_#b45309] transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                {t.playLevel} {profile.highestLevel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('levels')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/20 text-white font-bold text-sm px-5 py-4 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 text-amber-300" />
              <span>{t.levelMap}</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/20 text-white font-bold text-sm px-4 py-4 transition-colors cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-teal-300" />
              <span>{t.guideBtn}</span>
            </button>
          </div>
        </section>

        {/* Action Tiles Grid */}
        <section className="lg:col-span-5 grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('spin')}
            className="relative text-left rounded-2xl p-4 bg-gradient-to-br from-pink-500/35 to-purple-800/70 hover:brightness-110 border border-white/20 shadow-[0_4px_0_rgba(20,7,45,0.75)] active:translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between min-h-[112px]"
          >
            <div className="flex items-center justify-between">
              <Sparkles className="w-6 h-6 text-amber-300" />
              {canSpin && (
                <span className="text-[11px] font-extrabold text-amber-200">{t.freeLabel}</span>
              )}
            </div>
            <div className="mt-3">
              <div className="font-display font-extrabold text-sm text-white">{t.dailySpin}</div>
              <div className="text-xs text-purple-100/75 mt-0.5">{t.dailySpinSub}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onClaimDailyGift}
            className="relative text-left rounded-2xl p-4 bg-gradient-to-br from-teal-500/30 to-indigo-900/70 hover:brightness-110 border border-white/20 shadow-[0_4px_0_rgba(20,7,45,0.75)] active:translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between min-h-[112px]"
          >
            <div className="flex items-center justify-between">
              <Gift className="w-6 h-6 text-teal-300" />
              {canDailyGift && (
                <span className="text-[11px] font-extrabold text-teal-200">{t.freeLabel}</span>
              )}
            </div>
            <div className="mt-3">
              <div className="font-display font-extrabold text-sm text-white">{t.dailyGift}</div>
              <div className="text-xs text-purple-100/75 mt-0.5">{t.dailyGiftSub}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onClaimChest}
            className="relative text-left rounded-2xl p-4 bg-gradient-to-br from-amber-500/30 to-purple-900/70 hover:brightness-110 border border-white/20 shadow-[0_4px_0_rgba(20,7,45,0.75)] active:translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between min-h-[112px]"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl leading-none" aria-hidden="true">
                🧰
              </span>
              {canChest && (
                <span className="text-[11px] font-extrabold text-amber-200">{t.freeLabel}</span>
              )}
            </div>
            <div className="mt-3">
              <div className="font-display font-extrabold text-sm text-white">{t.treasureChest}</div>
              <div className="text-xs text-purple-100/75 mt-0.5">{t.treasureChestSub}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('record')}
            className="text-left rounded-2xl p-4 bg-gradient-to-br from-violet-500/30 to-purple-950/80 hover:brightness-110 border border-white/20 shadow-[0_4px_0_rgba(20,7,45,0.75)] active:translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between min-h-[112px]"
          >
            <Trophy className="w-6 h-6 text-amber-300" />
            <div className="mt-3">
              <div className="font-display font-extrabold text-sm text-white">{t.myRecord}</div>
              <div className="text-xs text-purple-100/75 mt-0.5">{t.myRecordSub}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="text-left rounded-2xl p-4 bg-gradient-to-br from-fuchsia-500/25 to-purple-950/80 hover:brightness-110 border border-white/20 shadow-[0_4px_0_rgba(20,7,45,0.75)] active:translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between min-h-[112px]"
          >
            <User className="w-6 h-6 text-pink-300" />
            <div className="mt-3">
              <div className="font-display font-extrabold text-sm text-white">{t.myProfile}</div>
              <div className="text-xs text-purple-100/75 mt-0.5">{t.myProfileSub}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onShareRecord}
            className="text-left rounded-2xl p-4 bg-gradient-to-br from-sky-500/25 to-purple-950/80 hover:brightness-110 border border-white/20 shadow-[0_4px_0_rgba(20,7,45,0.75)] active:translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between min-h-[112px]"
          >
            <Share2 className="w-6 h-6 text-sky-300" />
            <div className="mt-3">
              <div className="font-display font-extrabold text-sm text-white">{t.shareEarn}</div>
              <div className="text-xs text-purple-100/75 mt-0.5">{t.shareEarnSub}</div>
            </div>
          </button>

          {onWatchAdCoins && (
            <button
              type="button"
              onClick={onWatchAdCoins}
              className="col-span-2 text-left rounded-2xl p-4 bg-gradient-to-r from-emerald-500/30 to-teal-800/70 hover:brightness-110 border border-emerald-300/30 shadow-[0_4px_0_rgba(20,7,45,0.75)] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3"
            >
              <div>
                <div className="font-display font-extrabold text-sm text-white">
                  {t.watchAdCoinsTitle}
                </div>
                <div className="text-xs text-emerald-100/85 mt-0.5">{t.watchAdCoinsSub}</div>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-300 text-[#0c3926] font-display font-black text-xs whitespace-nowrap">
                +50 🪙
              </span>
            </button>
          )}
        </section>
      </div>
    </div>
  );
};
