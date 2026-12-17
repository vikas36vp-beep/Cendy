import React, { useState } from 'react';
import { ArrowLeft, Crown, Lock, Star } from 'lucide-react';
import type { Language } from '../types/game';
import { CHAPTERS, TRANSLATIONS } from '../i18n/translations';

interface LevelMapScreenProps {
  highestLevel: number;
  testUnlockAll: boolean;
  levelStars: Record<number, number>;
  coins: number;
  language: Language;
  onBack: () => void;
  onSelectLevel: (level: number) => void;
}

export const LevelMapScreen: React.FC<LevelMapScreenProps> = ({
  highestLevel,
  testUnlockAll,
  levelStars,
  coins,
  language,
  onBack,
  onSelectLevel,
}) => {
  const t = TRANSLATIONS[language];
  const initialChapter =
    CHAPTERS.find((c) => highestLevel >= c.start && highestLevel <= c.end)?.id || 1;
  const [selectedChapterId, setSelectedChapterId] = useState(initialChapter);

  const chapter = CHAPTERS.find((c) => c.id === selectedChapterId) || CHAPTERS[0];
  const levels = Array.from(
    { length: chapter.end - chapter.start + 1 },
    (_, i) => chapter.start + i
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-5 sm:py-8 space-y-5">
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
          <span>{coins.toLocaleString()}</span>
        </div>
      </div>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-amber-200">
          {t.levelsTitle}
        </h1>
        <p className="text-sm text-purple-200/80 mt-1">{t.levelsDesc}</p>
        {testUnlockAll && (
          <p className="text-xs font-bold text-teal-200 mt-1.5">{t.testModeBanner}</p>
        )}
      </div>

      {/* Chapter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CHAPTERS.map((ch) => {
          const active = ch.id === selectedChapterId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChapterId(ch.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-amber-300 text-[#4b1a4d] border-amber-200 shadow-sm'
                  : 'bg-white/10 text-purple-100 border-white/15 hover:bg-white/15'
              }`}
            >
              <span>{ch.emoji}</span>
              <span>{language === 'hi' ? ch.hi : ch.en}</span>
              <span className="opacity-70 tabular-nums">
                ({ch.start}-{ch.end})
              </span>
            </button>
          );
        })}
      </div>

      {/* Level Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 bg-[#261148]/85 border border-white/15 rounded-3xl p-4 sm:p-6 shadow-xl">
        {levels.map((lvl) => {
          const isUnlocked = testUnlockAll || lvl <= highestLevel;
          const isCurrent = lvl === highestLevel;
          const isBoss = lvl % 10 === 0;
          const stars = levelStars[lvl] || 0;

          return (
            <button
              key={lvl}
              type="button"
              disabled={!isUnlocked}
              onClick={() => onSelectLevel(lvl)}
              className={`relative aspect-square rounded-2xl border flex flex-col items-center justify-center p-2 transition-all ${
                !isUnlocked
                  ? 'bg-purple-950/50 border-white/10 text-purple-300/40 cursor-not-allowed'
                  : isCurrent
                    ? 'bg-gradient-to-br from-amber-300 to-amber-500 border-amber-100 text-[#4b1a4d] shadow-[0_4px_0_#b45309] ring-2 ring-amber-200/70 cursor-pointer hover:brightness-105 active:translate-y-0.5'
                    : 'bg-gradient-to-br from-purple-600/80 to-purple-900/90 border-white/25 text-white shadow-[0_4px_0_#1e0b3b] cursor-pointer hover:brightness-110 active:translate-y-0.5'
              }`}
            >
              {isBoss && (
                <Crown
                  className={`w-3.5 h-3.5 mb-0.5 ${
                    isCurrent ? 'text-[#4b1a4d]' : 'text-amber-300'
                  }`}
                />
              )}

              {isUnlocked ? (
                <span className="font-display font-black text-lg sm:text-xl tabular-nums leading-none">
                  {lvl}
                </span>
              ) : (
                <div className="flex flex-col items-center gap-0.5">
                  <Lock className="w-4 h-4 opacity-60" />
                  <span className="text-[11px] font-bold tabular-nums">{lvl}</span>
                </div>
              )}

              {isUnlocked && (
                <div className="flex items-center gap-0.5 mt-1.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3 h-3 ${
                        s <= stars
                          ? isCurrent
                            ? 'fill-[#4b1a4d] text-[#4b1a4d]'
                            : 'fill-amber-300 text-amber-300'
                          : isCurrent
                            ? 'text-[#4b1a4d]/30'
                            : 'text-white/25'
                      }`}
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
