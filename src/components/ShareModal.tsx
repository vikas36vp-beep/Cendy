import React, { useState } from 'react';
import { Check, Copy, Link2, MessageCircle, Share2, X } from 'lucide-react';
import type { Language } from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';

interface ShareModalProps {
  open: boolean;
  language: Language;
  shareUrl: string;
  shareText: string;
  onClose: () => void;
  onRewardShare: () => void;
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const ShareModal: React.FC<ShareModalProps> = ({
  open,
  language,
  shareUrl,
  shareText,
  onClose,
  onRewardShare,
}) => {
  const [copiedMode, setCopiedMode] = useState<'full' | 'link' | null>(null);
  const [rewardedThisOpen, setRewardedThisOpen] = useState(false);

  if (!open) return null;
  const t = TRANSLATIONS[language];

  const triggerRewardOnce = () => {
    if (!rewardedThisOpen) {
      setRewardedThisOpen(true);
      onRewardShare();
    }
  };

  const handleCopy = async (mode: 'full' | 'link') => {
    const payload = mode === 'link' ? shareUrl : shareText;
    const ok = await copyTextSafely(payload);
    if (ok) {
      setCopiedMode(mode);
      triggerRewardOnce();
      window.setTimeout(() => setCopiedMode(null), 2200);
    }
  };

  const handleClose = () => {
    setCopiedMode(null);
    setRewardedThisOpen(false);
    onClose();
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d041d]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#5d2d91] to-[#28104a] border-2 border-amber-300/75 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Share2 className="w-5 h-5 text-amber-300" />
            <h2 className="font-display text-xl font-black text-amber-200">{t.shareModalTitle}</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-purple-100/85 leading-relaxed">{t.shareModalDesc}</p>

        <div className="space-y-1.5">
          <label
            htmlFor="referralLinkField"
            className="block text-[11px] font-bold text-purple-200/85"
          >
            {t.shareLinkLabel}
          </label>
          <input
            id="referralLinkField"
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-xl bg-[#180a32] border border-white/20 px-3.5 py-2.5 text-xs text-amber-200 font-medium outline-none select-all"
          />
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => void handleCopy('full')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-[#4b1a4d] font-display font-black text-sm py-3.5 px-5 shadow-[0_4px_0_#b45309] active:translate-y-0.5 cursor-pointer transition-all whitespace-nowrap"
          >
            {copiedMode === 'full' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedMode === 'full' ? t.copiedSuccess : t.copyFullInvite}</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopy('link')}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 text-white font-bold text-xs py-3 px-3 cursor-pointer transition-colors whitespace-nowrap"
            >
              {copiedMode === 'link' ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <Link2 className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>{copiedMode === 'link' ? t.copiedSuccess : t.copyLinkOnly}</span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={triggerRewardOnce}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-500/85 hover:bg-emerald-500 border border-emerald-300/40 text-white font-bold text-xs py-3 px-3 cursor-pointer transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.shareWhatsApp}</span>
            </a>
          </div>
        </div>

        <p className="text-[11px] text-purple-200/75 leading-relaxed text-center">
          {t.sharePublishHint}
        </p>
      </div>
    </div>
  );
};
