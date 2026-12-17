import React, { useState } from 'react';
import { Globe, Play, Sparkles } from 'lucide-react';
import type { Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { CandyPiece } from './CandyPiece';

interface WelcomeScreenProps {
  initialName: string;
  language: Language;
  onToggleLanguage: () => void;
  onStart: (playerName: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialName,
  language,
  onToggleLanguage,
  onStart,
}) => {
  const [nameInput, setNameInput] = useState(initialName);
  const t = TRANSLATIONS[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 16) || (language === 'hi' ? 'खिलाड़ी' : 'Player');
    onStart(cleaned);
  };

  return (
    <div className="min-h-[calc(100dvh-2rem)] flex flex-col items-center justify-center py-6 px-4">
      <div className="w-full max-w-md bg-[#2a134e]/90 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-end mb-4">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <Globe className="w-4 h-4 text-amber-300" />
            <span>{language === 'en' ? 'हिंदी' : 'English'}</span>
          </button>
        </div>

        <div className="text-center mb-7">
          <div className="flex items-center justify-center gap-3 mb-4 animate-bob">
            <div className="w-14 h-14">
              <CandyPiece candy={{ id: 'w1', color: 'red', shape: 'heart', special: 'none' }} />
            </div>
            <div className="w-16 h-16">
              <CandyPiece candy={{ id: 'w2', color: 'purple', shape: 'round', special: 'bomb' }} />
            </div>
            <div className="w-14 h-14">
              <CandyPiece candy={{ id: 'w3', color: 'yellow', shape: 'star', special: 'striped_h' }} />
            </div>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-amber-200 drop-shadow-[0_4px_0_rgba(145,42,102,0.9)] text-balance">
            Sweet Crush World
          </h1>
          <p className="mt-2 text-sm text-purple-200/90 font-medium">{t.appSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="playerNameInput"
              className="block text-xs font-bold tracking-wide text-purple-100 mb-2"
            >
              {t.enterNameLabel}
            </label>
            <input
              id="playerNameInput"
              type="text"
              maxLength={16}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={t.enterNamePlaceholder}
              autoComplete="nickname"
              className="w-full rounded-2xl bg-[#180a32] border-2 border-purple-400/50 focus:border-amber-300 px-4 py-3.5 text-base text-white placeholder-purple-300/45 outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-extrabold text-base py-3.5 px-6 shadow-[0_5px_0_#b45309] active:translate-y-0.5 active:shadow-[0_2px_0_#b45309] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.startPlaying}</span>
            <Sparkles className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-purple-200/80 leading-relaxed">{t.welcomeHint}</p>
      </div>

      <p className="mt-6 text-xs text-purple-200/60 text-center">{t.footerTagline}</p>
    </div>
  );
};
