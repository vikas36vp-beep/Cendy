import React, { useState } from 'react';
import { ArrowLeft, Check, Download, RotateCcw, Star, Trophy, Unlock, Zap } from 'lucide-react';
import type { PlayerProgress } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';

interface ProfileScreenProps {
  profile: PlayerProgress;
  onBack: () => void;
  onSaveProfile: (name: string, avatar: string) => void;
  onToggleTestMode: () => void;
  onRequestReset: () => void;
}

const AVATARS = ['🦄', '🐼', '🦊', '🐱', '🐸', '🐻', '🦁', '🐰'];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  onBack,
  onSaveProfile,
  onToggleTestMode,
  onRequestReset,
}) => {
  const t = TRANSLATIONS[profile.language];
  const [nameInput, setNameInput] = useState(profile.name);
  const [selectedAvatar, setSelectedAvatar] = useState(profile.avatar);
  const [savedBanner, setSavedBanner] = useState(false);

  const totalStars = Object.values(profile.levelStars).reduce((sum, s) => sum + s, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned =
      nameInput.trim().slice(0, 16) || (profile.language === 'hi' ? 'खिलाड़ी' : 'Player');
    onSaveProfile(cleaned, selectedAvatar);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 1800);
  };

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
        <h1 className="font-display text-2xl sm:text-3xl font-black text-amber-200">
          {t.profileTitle}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="text-xs font-bold text-purple-100 mb-3">{t.chooseAvatar}</div>
            <div className="grid grid-cols-4 gap-2.5">
              {AVATARS.map((av) => {
                const active = av === selectedAvatar;
                return (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setSelectedAvatar(av)}
                    className={`h-14 rounded-2xl text-2xl flex items-center justify-center border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-300/25 border-amber-300 ring-2 ring-amber-300/50 scale-105'
                        : 'bg-white/10 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    {av}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="profileNameInput"
              className="block text-xs font-bold text-purple-100 mb-2"
            >
              {t.playerName}
            </label>
            <input
              id="profileNameInput"
              type="text"
              maxLength={16}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-2xl bg-[#180a32] border-2 border-purple-400/50 focus:border-amber-300 px-4 py-3 text-base text-white outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-base py-3.5 px-6 shadow-[0_5px_0_#b45309] active:translate-y-0.5 cursor-pointer transition-all whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            <span>{savedBanner ? t.profileSaved : t.saveProfile}</span>
          </button>
        </form>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/15">
          <div className="rounded-2xl bg-white/8 p-3.5 text-center">
            <Zap className="w-5 h-5 text-amber-300 mx-auto mb-1" />
            <div className="font-display font-black text-base tabular-nums text-white">
              {profile.xp.toLocaleString()}
            </div>
            <div className="text-[11px] text-purple-200/75">{t.xpPoints}</div>
          </div>

          <div className="rounded-2xl bg-white/8 p-3.5 text-center">
            <Trophy className="w-5 h-5 text-teal-300 mx-auto mb-1" />
            <div className="font-display font-black text-base tabular-nums text-white">
              {profile.highestLevel}
            </div>
            <div className="text-[11px] text-purple-200/75">{t.unlockedLevel}</div>
          </div>

          <div className="rounded-2xl bg-white/8 p-3.5 text-center">
            <Star className="w-5 h-5 text-pink-300 mx-auto mb-1" />
            <div className="font-display font-black text-base tabular-nums text-white">
              {totalStars}
            </div>
            <div className="text-[11px] text-purple-200/75">{t.totalStars}</div>
          </div>
        </div>

        {/* Testing & Progress Controls */}
        <div className="pt-4 border-t border-white/15 space-y-3">
          <h2 className="font-display font-bold text-sm text-purple-100">
            {t.testingControlsTitle}
          </h2>

          <button
            type="button"
            role="switch"
            aria-checked={profile.testUnlockAll}
            onClick={onToggleTestMode}
            className={`w-full flex items-center justify-between gap-3 rounded-2xl p-3.5 border text-left transition-colors cursor-pointer ${
              profile.testUnlockAll
                ? 'bg-teal-400/20 border-teal-300/50'
                : 'bg-white/8 hover:bg-white/12 border-white/15'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Unlock
                className={`w-5 h-5 shrink-0 ${
                  profile.testUnlockAll ? 'text-teal-300' : 'text-purple-200/70'
                }`}
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-white">{t.testModeLabel}</div>
                <div className="text-xs text-purple-200/75">{t.testModeDesc}</div>
              </div>
            </div>

            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                profile.testUnlockAll ? 'bg-teal-400' : 'bg-white/20'
              }`}
              aria-hidden="true"
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  profile.testUnlockAll ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          {typeof window !== 'undefined' && window.location.protocol !== 'file:' && (
            <a
              href="/sweet-crush-world.html"
              download="index.html"
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-amber-200 font-bold text-sm py-3 px-4 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.downloadSingleHtml}</span>
            </a>
          )}

          <button
            type="button"
            onClick={onRequestReset}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-300/35 text-rose-100 font-bold text-sm py-3 px-4 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.resetProgressBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
