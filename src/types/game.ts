export type Screen =
  | 'welcome'
  | 'loading'
  | 'home'
  | 'spin'
  | 'levels'
  | 'profile'
  | 'game'
  | 'record';

export type Language = 'en' | 'hi';

export type CandyColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

export type CandyShape = 'heart' | 'drop' | 'star' | 'hex' | 'diamond' | 'round';

export type SpecialType = 'none' | 'striped_h' | 'striped_v' | 'bomb';

export interface Candy {
  id: string;
  color: CandyColor;
  shape: CandyShape;
  special: SpecialType;
  isNew?: boolean;
}

export type Grid = (Candy | null)[][];

export interface Coord {
  r: number;
  c: number;
}

export interface FloatingScore {
  id: string;
  r: number;
  c: number;
  text: string;
  accent?: boolean;
}

export interface ParticleBurst {
  id: string;
  r: number;
  c: number;
  color: string;
}

export interface BeamEffect {
  id: string;
  dir: 'h' | 'v';
  index: number;
  color: string;
}

export interface ColorOrder {
  color: CandyColor;
  shape: CandyShape;
  target: number;
}

export interface LevelConfig {
  level: number;
  mode: 'score' | 'ice' | 'orders' | 'boss';
  targetScore: number;
  moves: number;
  iceGrid: number[][];
  totalIce: number;
  orders: ColorOrder[];
}

export interface StartBoosters {
  startBomb: boolean;
  startStripes: boolean;
  extraMoves: boolean;
}

export interface PlayerProgress {
  name: string;
  avatar: string;
  xp: number;
  coins: number;
  bestScore: number;
  highestLevel: number;
  levelStars: Record<number, number>;
  shareCount: number;
  lastSpinDate: string;
  lastDailyGiftDate: string;
  lastChestDate: string;
  language: Language;
  musicOn: boolean;
  soundOn: boolean;
  testUnlockAll: boolean;
}

export interface ModalConfig {
  emoji: string;
  title: string;
  message: string;
  stars?: number;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  tertiaryLabel?: string;
  onTertiary?: () => void;
}
