import React from 'react';
import { ArrowLeft, Award, Coins, Share2, Star, Trophy } from 'lucide-react';
import type { PlayerProgress } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';

interface RecordScreenProps {
  profile: PlayerProgress;
  onBack: () => void;
  onShareRecord: () => void;
}

export const RecordScreen: React.FC<RecordScreenProps> = ({
  profile,
  onBack,
  onShareRecord,
}) => {
  const t = TRANSLATIONS[profile.language];
  const totalStars = Object.values(profile.levelStars).reduce((sum, s) => sum + s, 0);

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-5 sm:py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.back}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-amber-200 to-amber-400 text-[#4c1d43] font-display font-black text-sm tabular-nums shadow-[0_3px_0_#b45309]">
          <span aria-hidden="true">🪙</span>
          <span>{profile.coins.toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-[#2a134e]/90 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-950 border border-white/20 flex items-center justify-center text-3xl">
            {profile.avatar}
          </div>
          <div>
            <div className="text-xs text-purple-200/75 font-semibold">{t.recordTitle}</div>
            <h1 className="font-display text-2xl font-black text-amber-200">{profile.name}</h1>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <Award className="w-6 h-6 text-amber-300 mb-2" />
            <div className="font-display text-2xl font-black tabular-nums text-white">
              {profile.highestLevel}
            </div>
            <div className="text-xs text-purple-200/80 mt-0.5">{t.highestLevel}</div>
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <Trophy className="w-6 h-6 text-pink-300 mb-2" />
            <div className="font-display text-2xl font-black tabular-nums text-white">
              {profile.bestScore.toLocaleString()}
            </div>
            <div className="text-xs text-purple-200/80 mt-0.5">{t.bestScore}</div>
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <Coins className="w-6 h-6 text-yellow-300 mb-2" />
            <div className="font-display text-2xl font-black tabular-nums text-white">
              {profile.coins.toLocaleString()}
            </div>
            <div className="text-xs text-purple-200/80 mt-0.5">{t.coinsCollected}</div>
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
            <Star className="w-6 h-6 text-teal-300 mb-2" />
            <div className="font-display text-2xl font-black tabular-nums text-white">
              {totalStars}
            </div>
            <div className="text-xs text-purple-200/80 mt-0.5">
              {t.totalStars} · {profile.shareCount} {t.shareRewards}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onShareRecord}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-base py-4 px-6 shadow-[0_5px_0_#b45309] active:translate-y-0.5 cursor-pointer transition-all whitespace-nowrap"
        >
          <Share2 className="w-5 h-5" />
          <span>{t.shareRecordBtn}</span>
        </button>
      </div>
    </div>
  );
};
