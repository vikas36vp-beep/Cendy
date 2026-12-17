import React from 'react';
import type { Candy } from '../types/game';

interface CandyPieceProps {
  candy: Candy;
  isSelected?: boolean;
  isMatched?: boolean;
  isHinted?: boolean;
}

const PALETTE = {
  red: { top: '#ff7da0', mid: '#ff3062', bottom: '#b50d3a', stroke: '#ffd1de' },
  orange: { top: '#ffc46b', mid: '#ff8a1e', bottom: '#b84b00', stroke: '#ffe7be' },
  yellow: { top: '#fff494', mid: '#ffd229', bottom: '#c48300', stroke: '#fffbd0' },
  green: { top: '#80ffbf', mid: '#1ed680', bottom: '#088249', stroke: '#c7ffe3' },
  blue: { top: '#87daff', mid: '#269eff', bottom: '#0b57b5', stroke: '#cdefff' },
  purple: { top: '#dfa3ff', mid: '#9e4fff', bottom: '#5819ab', stroke: '#f0d6ff' },
} as const;

export const CandyPiece: React.FC<CandyPieceProps> = React.memo(
  ({ candy, isSelected, isMatched, isHinted }) => {
    const gradId = `cg_${candy.id}`;

    if (candy.special === 'bomb') {
      return (
        <div
          className={`w-full h-full flex items-center justify-center pointer-events-none select-none ${
            isMatched ? 'animate-candy-matched' : 'animate-bomb-glow'
          } ${isHinted ? 'animate-hint-pulse' : ''}`}
        >
          <svg viewBox="0 0 64 64" className="w-[92%] h-[92%] drop-shadow-[0_4px_4px_rgba(12,4,28,0.65)]">
            <defs>
              <radialGradient id={`${gradId}_bomb`} cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#6b448e" />
                <stop offset="55%" stopColor="#2b1244" />
                <stop offset="100%" stopColor="#140624" />
              </radialGradient>
              <linearGradient id={`${gradId}_ring`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff5f9e" />
                <stop offset="25%" stopColor="#ffd84d" />
                <stop offset="50%" stopColor="#4bf2b5" />
                <stop offset="75%" stopColor="#4bc7ff" />
                <stop offset="100%" stopColor="#c27aff" />
              </linearGradient>
            </defs>
            <circle
              cx="32"
              cy="32"
              r="25"
              fill={`url(#${gradId}_bomb)`}
              stroke={`url(#${gradId}_ring)`}
              strokeWidth="4"
            />
            <circle cx="32" cy="32" r="16" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="22" cy="22" r="4.2" fill="#ff5f9e" />
            <circle cx="42" cy="22" r="4.2" fill="#ffd84d" />
            <circle cx="44" cy="39" r="4.2" fill="#4bf2b5" />
            <circle cx="20" cy="39" r="4.2" fill="#4bc7ff" />
            <circle cx="32" cy="45" r="4.2" fill="#c27aff" />
            <circle cx="32" cy="31" r="6" fill="#fff7c2" />
            <ellipse
              cx="23"
              cy="15"
              rx="7"
              ry="3.2"
              fill="#ffffff"
              opacity="0.45"
              transform="rotate(-24 23 15)"
            />
          </svg>
        </div>
      );
    }

    const palette = PALETTE[candy.color];
    const animClass = isMatched
      ? 'animate-candy-matched'
      : isSelected
        ? 'animate-candy-selected'
        : isHinted
          ? 'animate-hint-pulse'
          : candy.isNew
            ? 'animate-candy-drop'
            : '';

    const shapePath = () => {
      switch (candy.shape) {
        case 'heart':
          return (
            <path
              d="M32 54 C24 47 7 35 8 21 C9 8 26 6 32 19 C38 6 55 8 56 21 C57 35 40 47 32 54 Z"
              fill={`url(#${gradId})`}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          );
        case 'drop':
          return (
            <path
              d="M32 6 C32 6 54 27 54 40 C54 51.5 44.2 58 32 58 C19.8 58 10 51.5 10 40 C10 27 32 6 32 6 Z"
              fill={`url(#${gradId})`}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          );
        case 'star':
          return (
            <path
              d="M32 5 L39.5 22.5 L58 24 L43.5 36.5 L48.5 55.5 L32 45 L15.5 55.5 L20.5 36.5 L6 24 L24.5 22.5 Z"
              fill={`url(#${gradId})`}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          );
        case 'hex':
          return (
            <path
              d="M18 8 H46 L58 32 L46 56 H18 L6 32 Z"
              fill={`url(#${gradId})`}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          );
        case 'diamond':
          return (
            <path
              d="M32 6 L57 32 L32 58 L7 32 Z"
              fill={`url(#${gradId})`}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          );
        case 'round':
        default:
          return (
            <circle
              cx="32"
              cy="32"
              r="24"
              fill={`url(#${gradId})`}
              stroke={palette.stroke}
              strokeWidth="2.4"
            />
          );
      }
    };

    const clipShape = () => {
      switch (candy.shape) {
        case 'heart':
          return <path d="M32 54 C24 47 7 35 8 21 C9 8 26 6 32 19 C38 6 55 8 56 21 C57 35 40 47 32 54 Z" />;
        case 'drop':
          return <path d="M32 6 C32 6 54 27 54 40 C54 51.5 44.2 58 32 58 C19.8 58 10 51.5 10 40 C10 27 32 6 32 6 Z" />;
        case 'star':
          return <path d="M32 5 L39.5 22.5 L58 24 L43.5 36.5 L48.5 55.5 L32 45 L15.5 55.5 L20.5 36.5 L6 24 L24.5 22.5 Z" />;
        case 'hex':
          return <path d="M18 8 H46 L58 32 L46 56 H18 L6 32 Z" />;
        case 'diamond':
          return <path d="M32 6 L57 32 L32 58 L7 32 Z" />;
        case 'round':
        default:
          return <circle cx="32" cy="32" r="24" />;
      }
    };

    return (
      <div
        className={`w-full h-full flex items-center justify-center pointer-events-none select-none ${animClass}`}
      >
        <svg
          viewBox="0 0 64 64"
          className="w-[90%] h-[90%] drop-shadow-[0_4px_3px_rgba(12,4,28,0.65)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor={palette.top} />
              <stop offset="52%" stopColor={palette.mid} />
              <stop offset="100%" stopColor={palette.bottom} />
            </linearGradient>
            <clipPath id={`${gradId}_clip`}>{clipShape()}</clipPath>
          </defs>

          {shapePath()}

          {candy.special === 'striped_h' && (
            <g clipPath={`url(#${gradId}_clip)`} opacity="0.88">
              <rect x="0" y="17" width="64" height="5" fill="#ffffff" />
              <rect x="0" y="29.5" width="64" height="5" fill="#ffffff" />
              <rect x="0" y="42" width="64" height="5" fill="#ffffff" />
            </g>
          )}

          {candy.special === 'striped_v' && (
            <g clipPath={`url(#${gradId}_clip)`} opacity="0.88">
              <rect x="17" y="0" width="5" height="64" fill="#ffffff" />
              <rect x="29.5" y="0" width="5" height="64" fill="#ffffff" />
              <rect x="42" y="0" width="5" height="64" fill="#ffffff" />
            </g>
          )}

          {/* Glossy top highlight */}
          <ellipse
            cx="24"
            cy="18"
            rx="8.5"
            ry="4"
            fill="#ffffff"
            opacity="0.52"
            transform="rotate(-26 24 18)"
          />
          <circle cx="35" cy="14" r="2.2" fill="#ffffff" opacity="0.55" />
        </svg>
      </div>
    );
  }
);

CandyPiece.displayName = 'CandyPiece';
