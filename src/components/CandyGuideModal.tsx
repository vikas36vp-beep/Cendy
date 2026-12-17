import React from 'react';
import { Snowflake, X } from 'lucide-react';
import type { Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { CandyPiece } from './CandyPiece';

interface CandyGuideModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

export const CandyGuideModal: React.FC<CandyGuideModalProps> = ({
  open,
  language,
  onClose,
}) => {
  if (!open) return null;
  const t = TRANSLATIONS[language];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d041d]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#5d2d91] to-[#28104a] border-2 border-amber-300/75 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-black text-amber-200">{t.guideTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div className="flex items-center gap-4 rounded-2xl bg-white/10 border border-white/15 p-3.5">
            <div className="w-12 h-12 shrink-0">
              <CandyPiece candy={{ id: 'g_s', color: 'blue', shape: 'diamond', special: 'striped_h' }} />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-amber-200">
                {t.guideMatch4Title}
              </div>
              <p className="text-xs text-purple-100/85 mt-0.5 leading-relaxed">
                {t.guideMatch4Desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-white/10 border border-white/15 p-3.5">
            <div className="w-12 h-12 shrink-0">
              <CandyPiece candy={{ id: 'g_b', color: 'purple', shape: 'round', special: 'bomb' }} />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-amber-200">
                {t.guideMatch5Title}
              </div>
              <p className="text-xs text-purple-100/85 mt-0.5 leading-relaxed">
                {t.guideMatch5Desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-white/10 border border-white/15 p-3.5">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-cyan-200/30 border-2 border-cyan-200/80 flex items-center justify-center shadow-inner">
              <Snowflake className="w-6 h-6 text-cyan-100" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-amber-200">
                {t.guideIceTitle}
              </div>
              <p className="text-xs text-purple-100/85 mt-0.5 leading-relaxed">
                {t.guideIceDesc}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-sm py-3 px-5 shadow-[0_4px_0_#b45309] active:translate-y-0.5 cursor-pointer"
        >
          {t.awesome}
        </button>
      </div>
    </div>
  );
};
