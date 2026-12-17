import React, { useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../utils/audio';

interface SpinWheelScreenProps {
  coins: number;
  lastSpinDate: string;
  language: Language;
  onBack: () => void;
  onWinSpin: (reward: number) => void;
}

const WHEEL_SLICES = [
  { value: 50, label: '🪙 50', color: '#ff5d96' },
  { value: 100, label: '🎁 100', color: '#6b3bb5' },
  { value: 25, label: '🪙 25', color: '#2cb6cb' },
  { value: 150, label: '⭐ 150', color: '#ff9a35' },
  { value: 75, label: '🪙 75', color: '#65c452' },
  { value: 200, label: '💎 200', color: '#9e56df' },
  { value: 30, label: '🪙 30', color: '#ea5274' },
  { value: 500, label: '👑 500', color: '#3476d8' },
];

export const SpinWheelScreen: React.FC<SpinWheelScreenProps> = ({
  coins,
  lastSpinDate,
  language,
  onBack,
  onWinSpin,
}) => {
  const t = TRANSLATIONS[language];
  const today = new Date().toLocaleDateString('en-CA');
  const canSpinToday = lastSpinDate !== today;

  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const handleSpin = () => {
    if (!canSpinToday || spinning) return;
    setSpinning(true);
    soundEngine.unlock();

    const index = Math.floor(Math.random() * WHEEL_SLICES.length);
    const sliceDeg = 360 / WHEEL_SLICES.length;
    // Slice i center starts at (i * 45 + 22.5) deg clockwise from top (12 o'clock).
    // Rotating clockwise by targetMod places slice i center directly under top pointer (0 deg).
    const targetMod = (360 - (index * sliceDeg + sliceDeg / 2)) % 360;
    const currentMod = ((angle % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const nextAngle = angle + 360 * 5 + delta;

    setAngle(nextAngle);

    // Subtle ticks while wheel spins
    const tickTimes = [150, 340, 560, 810, 1100, 1450, 1880, 2380, 2950, 3520];
    tickTimes.forEach((ms) => {
      window.setTimeout(() => soundEngine.playTick(), ms);
    });

    window.setTimeout(() => {
      setSpinning(false);
      soundEngine.playWin();
      onWinSpin(WHEEL_SLICES[index].value);
    }, 4100);
  };

  const gradientStops = WHEEL_SLICES.map(
    (s, idx) => `${s.color} ${idx * 45}deg ${(idx + 1) * 45}deg`
  ).join(', ');

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-5 sm:py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          disabled={spinning}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-sm font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.back}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-amber-200 to-amber-400 text-[#4c1d43] font-display font-black text-sm tabular-nums shadow-[0_3px_0_#b45309]">
          <span aria-hidden="true">🪙</span>
          <span>{coins.toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-[#2a134e]/90 border border-white/20 rounded-3xl p-6 sm:p-8 text-center shadow-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-black text-amber-200 mb-2">
          {t.spinTitle}
        </h1>
        <p className="text-sm text-purple-100/85 mb-6">
          {canSpinToday ? t.spinReady : t.spinUsed}
        </p>

        {/* Wheel */}
        <div className="relative flex flex-col items-center justify-center my-4">
          <div
            className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_4px_4px_rgba(0,0,0,0.6)] z-10 -mb-2.5"
            aria-hidden="true"
          />

          <div
            className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border-[8px] border-amber-200 shadow-[0_0_0_6px_#733aa7,0_16px_36px_rgba(8,2,20,0.8)]"
            style={{
              background: `conic-gradient(${gradientStops})`,
              transform: `rotate(${angle}deg)`,
              transition: spinning ? 'transform 4s cubic-bezier(0.12, 0.72, 0.1, 1)' : 'none',
            }}
          >
            {WHEEL_SLICES.map((slice, idx) => {
              const deg = idx * 45 + 22.5;
              return (
                <div
                  key={idx}
                  className="absolute left-1/2 top-1/2 w-20 -ml-10 -mt-3 text-center font-display font-black text-sm text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.75)] select-none"
                  style={{
                    transform: `rotate(${deg}deg) translateY(-104px) rotate(-${deg}deg)`,
                  }}
                >
                  {slice.label}
                </div>
              );
            })}

            <div className="absolute inset-[36%] rounded-full bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 border-4 border-white/80 flex items-center justify-center shadow-lg">
              <span className="font-display font-black text-sm text-[#4c1d43] tracking-wider">
                SPIN
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!canSpinToday || spinning}
          onClick={handleSpin}
          className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-base py-4 px-6 shadow-[0_5px_0_#b45309] active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-all whitespace-nowrap"
        >
          <Sparkles className="w-5 h-5" />
          <span>{t.spinBtn}</span>
        </button>
      </div>
    </div>
  );
};
