import React, { useEffect, useState } from 'react';
import type { Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { CandyPiece } from './CandyPiece';

interface LoadingScreenProps {
  language: Language;
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ language, onComplete }) => {
  const [percent, setPercent] = useState(0);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPercent((prev) => {
        const next = Math.min(100, prev + Math.floor(Math.random() * 18) + 12);
        if (next >= 100) {
          window.clearInterval(timer);
          window.setTimeout(onComplete, 240);
        }
        return next;
      });
    }, 95);
    return () => window.clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="min-h-[calc(100dvh-2rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-sm text-center bg-[#2a134e]/85 border border-white/20 rounded-3xl p-8 shadow-2xl">
        <div className="w-20 h-20 mx-auto mb-5 animate-bob">
          <CandyPiece candy={{ id: 'load1', color: 'blue', shape: 'diamond', special: 'none' }} />
        </div>
        <h2 className="font-display text-2xl font-black text-amber-200 mb-1">Sweet Crush World</h2>
        <p className="text-xs font-semibold text-purple-200/80 mb-6">{t.gettingReady}</p>

        <div className="h-3.5 w-full rounded-full bg-[#15082b] border border-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-teal-300 transition-[width] duration-100"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="mt-2.5 text-sm font-bold tabular-nums text-amber-200">{percent}%</div>
        <p className="mt-3 text-xs text-purple-200/75">{t.preparingWorld}</p>
      </div>
    </div>
  );
};
