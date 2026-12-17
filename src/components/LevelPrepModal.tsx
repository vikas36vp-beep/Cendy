import React, { useMemo, useState } from 'react';
import { Check, Crown, Play, Snowflake, Sparkles, Star, X } from 'lucide-react';
import type { Language, StartBoosters } from '../types/game';
import { CHAPTERS, TRANSLATIONS } from '../i18n/translations';
import { getLevelConfig } from '../utils/matchEngine';
import { soundEngine } from '../utils/audio';
import { CandyPiece } from './CandyPiece';

interface LevelPrepModalProps {
  level: number | null;
  coins: number;
  earnedStars: number;
  language: Language;
  onClose: () => void;
  onStartLevel: (level: number, boosters: StartBoosters, cost: number) => void;
}

export const BOOSTER_COSTS = {
  startBomb: 60,
  startStripes: 45,
  extraMoves: 50,
} as const;

export const LevelPrepModal: React.FC<LevelPrepModalProps> = ({
  level,
  coins,
  earnedStars,
  language,
  onClose,
  onStartLevel,
}) => {
  const [boosters, setBoosters] = useState<StartBoosters>({
    startBomb: false,
    startStripes: false,
    extraMoves: false,
  });

  const config = useMemo(() => (level ? getLevelConfig(level) : null), [level]);

  if (!level || !config) return null;

  const t = TRANSLATIONS[language];
  const chapter =
    CHAPTERS.find((c) => level >= c.start && level <= c.end) || CHAPTERS[0];

  const totalCost =
    (boosters.startBomb ? BOOSTER_COSTS.startBomb : 0) +
    (boosters.startStripes ? BOOSTER_COSTS.startStripes : 0) +
    (boosters.extraMoves ? BOOSTER_COSTS.extraMoves : 0);

  const toggleBooster = (key: keyof StartBoosters) => {
    const currentlyOn = boosters[key];
    if (!currentlyOn) {
      const nextCost = totalCost + BOOSTER_COSTS[key];
      if (nextCost > coins) {
        soundEngine.playInvalid();
        return;
      }
    }
    soundEngine.playBoosterToggle();
    setBoosters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleClose = () => {
    setBoosters({ startBomb: false, startStripes: false, extraMoves: false });
    onClose();
  };

  const handleStart = () => {
    const chosen = { ...boosters };
    const cost = totalCost;
    setBoosters({ startBomb: false, startStripes: false, extraMoves: false });
    onStartLevel(level, chosen, cost);
  };

  const modeLabel =
    config.mode === 'boss'
      ? t.modeBoss
      : config.mode === 'ice'
        ? t.modeIce
        : config.mode === 'orders'
          ? t.modeOrders
          : t.modeScore;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d041d]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#5d2d91] to-[#261047] border-2 border-amber-300/80 p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-purple-200/85 flex items-center gap-1.5">
              <span>{chapter.emoji}</span>
              <span>{language === 'hi' ? chapter.hi : chapter.en}</span>
              <span aria-hidden="true">·</span>
              <span>{modeLabel}</span>
            </div>
            <h2 className="font-display text-2xl font-black text-amber-200 flex items-center gap-2 mt-0.5">
              <span>
                {t.levelLabel} {level}
              </span>
              {config.mode === 'boss' && <Crown className="w-5 h-5 text-amber-300" />}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.cancelBtn}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stars + Level Targets Summary */}
        <div className="rounded-2xl bg-[#1b0b38]/80 border border-white/15 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-purple-100">
              {t.targetLabel}:{' '}
              <span className="text-amber-200 tabular-nums">
                {config.targetScore.toLocaleString()}
              </span>
              <span className="mx-2 opacity-50">·</span>
              {t.movesLabel}:{' '}
              <span className="text-teal-200 tabular-nums">
                {config.moves + (boosters.extraMoves ? 5 : 0)}
              </span>
            </span>

            <div className="flex items-center gap-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    s <= earnedStars ? 'fill-amber-300 text-amber-300' : 'text-white/20'
                  }`}
                />
              ))}
            </div>
          </div>

          {(config.totalIce > 0 || config.orders.length > 0) && (
            <div className="flex flex-wrap items-center gap-3 pt-1.5 border-t border-white/10 text-xs font-bold">
              {config.totalIce > 0 && (
                <span className="inline-flex items-center gap-1 text-cyan-200">
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>
                    {t.iceLeft}: {config.totalIce}
                  </span>
                </span>
              )}
              {config.orders.map((ord) => (
                <span key={ord.color} className="inline-flex items-center gap-1 text-white">
                  <span className="w-4 h-4 inline-block">
                    <CandyPiece
                      candy={{
                        id: `prep_${ord.color}`,
                        color: ord.color,
                        shape: ord.shape,
                        special: 'none',
                      }}
                    />
                  </span>
                  <span className="tabular-nums">×{ord.target}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Coin Booster Shop */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-purple-100">{t.prepBoostersTitle}</span>
            <span className="text-amber-200 tabular-nums">🪙 {coins.toLocaleString()}</span>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => toggleBooster('startBomb')}
              disabled={!boosters.startBomb && totalCost + BOOSTER_COSTS.startBomb > coins}
              className={`w-full flex items-center justify-between gap-3 rounded-2xl p-3 border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                boosters.startBomb
                  ? 'bg-amber-300/20 border-amber-300 ring-1 ring-amber-200'
                  : 'bg-white/10 hover:bg-white/15 border-white/15'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0">
                  <CandyPiece
                    candy={{ id: 'pb_bomb', color: 'purple', shape: 'round', special: 'bomb' }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-white truncate">
                    {t.boosterBombTitle}
                  </div>
                  <div className="text-[11px] text-purple-200/80">{t.boosterBombDesc}</div>
                </div>
              </div>
              <div className="shrink-0 inline-flex items-center gap-1.5 text-xs font-black tabular-nums text-amber-200">
                {boosters.startBomb ? (
                  <Check className="w-4 h-4 text-emerald-300" />
                ) : (
                  <span>🪙 {BOOSTER_COSTS.startBomb}</span>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => toggleBooster('startStripes')}
              disabled={!boosters.startStripes && totalCost + BOOSTER_COSTS.startStripes > coins}
              className={`w-full flex items-center justify-between gap-3 rounded-2xl p-3 border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                boosters.startStripes
                  ? 'bg-amber-300/20 border-amber-300 ring-1 ring-amber-200'
                  : 'bg-white/10 hover:bg-white/15 border-white/15'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0">
                  <CandyPiece
                    candy={{
                      id: 'pb_stripe',
                      color: 'blue',
                      shape: 'diamond',
                      special: 'striped_h',
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-white truncate">
                    {t.boosterStripesTitle}
                  </div>
                  <div className="text-[11px] text-purple-200/80">{t.boosterStripesDesc}</div>
                </div>
              </div>
              <div className="shrink-0 inline-flex items-center gap-1.5 text-xs font-black tabular-nums text-amber-200">
                {boosters.startStripes ? (
                  <Check className="w-4 h-4 text-emerald-300" />
                ) : (
                  <span>🪙 {BOOSTER_COSTS.startStripes}</span>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => toggleBooster('extraMoves')}
              disabled={!boosters.extraMoves && totalCost + BOOSTER_COSTS.extraMoves > coins}
              className={`w-full flex items-center justify-between gap-3 rounded-2xl p-3 border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                boosters.extraMoves
                  ? 'bg-amber-300/20 border-amber-300 ring-1 ring-amber-200'
                  : 'bg-white/10 hover:bg-white/15 border-white/15'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-teal-400/25 border border-teal-300/40 flex items-center justify-center font-display font-black text-sm text-teal-200 shrink-0">
                  +5
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-white truncate">
                    {t.boosterMovesTitle}
                  </div>
                  <div className="text-[11px] text-purple-200/80">{t.boosterMovesDesc}</div>
                </div>
              </div>
              <div className="shrink-0 inline-flex items-center gap-1.5 text-xs font-black tabular-nums text-amber-200">
                {boosters.extraMoves ? (
                  <Check className="w-4 h-4 text-emerald-300" />
                ) : (
                  <span>🪙 {BOOSTER_COSTS.extraMoves}</span>
                )}
              </div>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-base py-3.5 px-6 shadow-[0_5px_0_#b45309] active:translate-y-0.5 cursor-pointer transition-all whitespace-nowrap"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>
            {t.startLevelBtn}
            {totalCost > 0 ? ` (🪙 ${totalCost})` : ''}
          </span>
          <Sparkles className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
