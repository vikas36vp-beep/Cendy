import React from 'react';
import { Star } from 'lucide-react';
import type { ModalConfig } from '../types/game';

interface GameModalProps {
  modal: ModalConfig | null;
}

const CONFETTI_PIECES = [
  { left: '8%', color: '#ff5f9e', delay: '0ms', cx: '-18px' },
  { left: '18%', color: '#ffd84d', delay: '90ms', cx: '22px' },
  { left: '28%', color: '#4bf2b5', delay: '40ms', cx: '-14px' },
  { left: '38%', color: '#4bc7ff', delay: '140ms', cx: '26px' },
  { left: '48%', color: '#ff8a1e', delay: '20ms', cx: '-24px' },
  { left: '58%', color: '#c27aff', delay: '110ms', cx: '18px' },
  { left: '68%', color: '#ff5f9e', delay: '60ms', cx: '-20px' },
  { left: '78%', color: '#ffd84d', delay: '160ms', cx: '16px' },
  { left: '88%', color: '#4bf2b5', delay: '75ms', cx: '-12px' },
  { left: '94%', color: '#4bc7ff', delay: '130ms', cx: '-22px' },
];

export const GameModal: React.FC<GameModalProps> = ({ modal }) => {
  if (!modal) return null;

  const isVictory = typeof modal.stars === 'number' && modal.stars > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d041d]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative overflow-hidden w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#5d2d91] to-[#28104a] border-2 border-amber-300/80 p-6 sm:p-7 text-center shadow-2xl">
        {isVictory && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden" aria-hidden="true">
            {CONFETTI_PIECES.map((c, idx) => (
              <span
                key={idx}
                className="absolute top-0 w-2.5 h-3.5 rounded-sm animate-confetti"
                style={
                  {
                    left: c.left,
                    backgroundColor: c.color,
                    animationDelay: c.delay,
                    '--cx': c.cx,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        <div className="relative z-10">
          <div className="text-5xl mb-3 select-none" aria-hidden="true">
            {modal.emoji}
          </div>

          {isVictory && (
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((s) => {
                const earned = s <= modal.stars!;
                return (
                  <Star
                    key={s}
                    style={earned ? { animationDelay: `${s * 140}ms` } : undefined}
                    className={`w-8 h-8 ${
                      earned
                        ? 'fill-amber-300 text-amber-300 animate-star-pop drop-shadow-[0_2px_6px_rgba(251,191,36,0.65)]'
                        : 'text-white/20'
                    }`}
                  />
                );
              })}
            </div>
          )}

          <h2 className="font-display text-2xl font-black text-amber-200 mb-2">{modal.title}</h2>
          <p className="text-sm text-purple-100/90 leading-relaxed mb-6">{modal.message}</p>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={modal.onPrimary}
              className="w-full rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-base py-3.5 px-5 shadow-[0_4px_0_#b45309] active:translate-y-0.5 cursor-pointer transition-all whitespace-nowrap"
            >
              {modal.primaryLabel}
            </button>

            {modal.secondaryLabel && modal.onSecondary && (
              <button
                type="button"
                onClick={modal.onSecondary}
                className="w-full rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 text-white font-bold text-sm py-3 px-5 cursor-pointer transition-colors whitespace-nowrap"
              >
                {modal.secondaryLabel}
              </button>
            )}

            {modal.tertiaryLabel && modal.onTertiary && (
              <button
                type="button"
                onClick={modal.onTertiary}
                className="w-full rounded-2xl bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-300/45 text-emerald-100 font-bold text-sm py-3 px-5 cursor-pointer transition-colors whitespace-nowrap"
              >
                {modal.tertiaryLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
