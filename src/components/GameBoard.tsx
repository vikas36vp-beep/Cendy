import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crown,
  Hammer,
  HelpCircle,
  Lightbulb,
  Menu,
  Shuffle,
  Snowflake,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BeamEffect,
  CandyColor,
  Coord,
  FloatingScore,
  Grid,
  ModalConfig,
  ParticleBurst,
  PlayerProgress,
  StartBoosters,
} from '../types/game';
import { TRANSLATIONS } from '../i18n/translations';
import { soundEngine } from '../utils/audio';
import {
  isAdMobNativeAvailable,
  maybeShowInterstitialAfterLevel,
  showRewardedAd,
} from '../utils/admob';
import {
  applyGravityAndRefill,
  BOARD_SIZE,
  CANDY_HEX_COLORS,
  calculateStars,
  cloneGrid,
  createInitialBoard,
  expandSpecialBlasts,
  findMatches,
  findValidMove,
  getLevelConfig,
  isLevelGoalMet,
} from '../utils/matchEngine';
import { CandyPiece } from './CandyPiece';

interface GameBoardProps {
  level: number;
  startBoosters?: StartBoosters;
  profile: PlayerProgress;
  onExitToMenu: () => void;
  onToggleSound: () => void;
  onOpenGuide: () => void;
  onSpendCoins: (amount: number) => boolean;
  onLevelComplete: (stats: {
    level: number;
    score: number;
    stars: number;
    coinReward: number;
    xpReward: number;
  }) => void;
  onUpdateBestScore: (score: number) => void;
  onOpenModal: (modal: ModalConfig | null) => void;
  onSelectLevel: (level: number) => void;
}

const HAMMER_COIN_COST = 50;
const SHUFFLE_COIN_COST = 40;
const EXTRA_MOVES_COST = 80;

const emptyColorCounts = (): Record<CandyColor, number> => ({
  red: 0,
  orange: 0,
  yellow: 0,
  green: 0,
  blue: 0,
  purple: 0,
});

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  startBoosters,
  profile,
  onExitToMenu,
  onToggleSound,
  onOpenGuide,
  onSpendCoins,
  onLevelComplete,
  onUpdateBestScore,
  onOpenModal,
  onSelectLevel,
}) => {
  const t = TRANSLATIONS[profile.language];
  const levelConfig = useMemo(() => getLevelConfig(level), [level]);
  const targetScore = levelConfig.targetScore;
  const isBoss = levelConfig.mode === 'boss';

  const [grid, setGrid] = useState<Grid>(() => createInitialBoard(startBoosters));
  const [iceGrid, setIceGrid] = useState<number[][]>(() =>
    levelConfig.iceGrid.map((r) => [...r])
  );
  const [collectedColors, setCollectedColors] = useState<Record<CandyColor, number>>(
    emptyColorCounts
  );
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(
    levelConfig.moves + (startBoosters?.extraMoves ? 5 : 0)
  );
  const [selected, setSelected] = useState<Coord | null>(null);
  const [matchedKeys, setMatchedKeys] = useState<Set<string>>(new Set());
  const [hintKeys, setHintKeys] = useState<Set<string>>(new Set());
  const [hammerMode, setHammerMode] = useState(false);
  const [freeHammerUsed, setFreeHammerUsed] = useState(false);
  const [freeShuffleUsed, setFreeShuffleUsed] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [particles, setParticles] = useState<ParticleBurst[]>([]);
  const [beams, setBeams] = useState<BeamEffect[]>([]);
  const [shaking, setShaking] = useState(false);
  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);
  const gridRef = useRef(grid);
  const iceRef = useRef(iceGrid);
  const collectedRef = useRef(collectedColors);
  const scoreRef = useRef(score);
  const movesRef = useRef(movesLeft);
  const dragOriginRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);
  const timersRef = useRef<number[]>([]);

  gridRef.current = grid;
  iceRef.current = iceGrid;
  collectedRef.current = collectedColors;
  scoreRef.current = score;
  movesRef.current = movesLeft;

  const setBusyState = (val: boolean) => {
    busyRef.current = val;
    setBusy(val);
  };

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const showToast = useCallback(
    (msg: string) => {
      setToastMsg(msg);
      schedule(() => setToastMsg((curr) => (curr === msg ? null : curr)), 1100);
    },
    [schedule]
  );

  const triggerShake = useCallback(() => {
    setShaking(true);
    schedule(() => setShaking(false), 340);
  }, [schedule]);

  const spawnFloatingText = useCallback(
    (r: number, c: number, text: string, accent = false) => {
      const id = `fs_${Date.now()}_${Math.random()}`;
      setFloatingScores((prev) => [...prev, { id, r, c, text, accent }]);
      schedule(() => {
        setFloatingScores((prev) => prev.filter((item) => item.id !== id));
      }, 920);
    },
    [schedule]
  );

  const spawnParticles = useCallback(
    (cells: Coord[], sourceGrid: Grid) => {
      const bursts: ParticleBurst[] = cells.slice(0, 14).map((coord, idx) => {
        const candy = sourceGrid[coord.r]?.[coord.c];
        const color = candy ? CANDY_HEX_COLORS[candy.color] : '#ffd84d';
        return {
          id: `pt_${Date.now()}_${idx}_${Math.random()}`,
          r: coord.r,
          c: coord.c,
          color,
        };
      });
      setParticles((prev) => [...prev, ...bursts]);
      schedule(() => {
        const ids = new Set(bursts.map((b) => b.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 520);
    },
    [schedule]
  );

  const spawnBeamsForCells = useCallback(
    (coords: Coord[], sourceGrid: Grid) => {
      const newBeams: BeamEffect[] = [];
      coords.forEach(({ r, c }) => {
        const candy = sourceGrid[r]?.[c];
        if (!candy) return;
        if (candy.special === 'striped_h') {
          newBeams.push({
            id: `bm_h_${r}_${Date.now()}_${Math.random()}`,
            dir: 'h',
            index: r,
            color: CANDY_HEX_COLORS[candy.color],
          });
        } else if (candy.special === 'striped_v') {
          newBeams.push({
            id: `bm_v_${c}_${Date.now()}_${Math.random()}`,
            dir: 'v',
            index: c,
            color: CANDY_HEX_COLORS[candy.color],
          });
        }
      });

      if (newBeams.length > 0) {
        setBeams((prev) => [...prev, ...newBeams]);
        schedule(() => {
          const ids = new Set(newBeams.map((b) => b.id));
          setBeams((prev) => prev.filter((b) => !ids.has(b.id)));
        }, 360);
      }
    },
    [schedule]
  );

  const applyClearedEffects = useCallback(
    (coords: Coord[], sourceGrid: Grid) => {
      // Update color collection
      const nextCollected = { ...collectedRef.current };
      let iceCracked = false;
      const nextIce = iceRef.current.map((row) => [...row]);

      coords.forEach(({ r, c }) => {
        const candy = sourceGrid[r]?.[c];
        if (candy && candy.special !== 'bomb') {
          nextCollected[candy.color] = (nextCollected[candy.color] || 0) + 1;
        }
        if (nextIce[r]?.[c] > 0) {
          nextIce[r][c] = Math.max(0, nextIce[r][c] - 1);
          iceCracked = true;
        }
      });

      collectedRef.current = nextCollected;
      setCollectedColors(nextCollected);

      if (iceCracked) {
        iceRef.current = nextIce;
        setIceGrid(nextIce);
        soundEngine.playIceCrack();
      }
    },
    []
  );

  const resetLevel = useCallback(
    (targetLevel: number, boosters?: StartBoosters) => {
      clearAllTimers();
      onOpenModal(null);
      dragOriginRef.current = null;
      const cfg = getLevelConfig(targetLevel);
      const freshBoard = createInitialBoard(boosters);
      const freshIce = cfg.iceGrid.map((r) => [...r]);
      const freshColors = emptyColorCounts();
      const totalMoves = cfg.moves + (boosters?.extraMoves ? 5 : 0);

      setGrid(freshBoard);
      gridRef.current = freshBoard;
      setIceGrid(freshIce);
      iceRef.current = freshIce;
      setCollectedColors(freshColors);
      collectedRef.current = freshColors;
      setScore(0);
      scoreRef.current = 0;
      setMovesLeft(totalMoves);
      movesRef.current = totalMoves;
      setSelected(null);
      setMatchedKeys(new Set());
      setHintKeys(new Set());
      setHammerMode(false);
      setFreeHammerUsed(false);
      setFreeShuffleUsed(false);
      setFloatingScores([]);
      setParticles([]);
      setBeams([]);
      setShaking(false);
      setBusyState(false);
    },
    [clearAllTimers, onOpenModal]
  );

  useEffect(() => {
    resetLevel(level, startBoosters);
    return () => clearAllTimers();
  }, [level, startBoosters, resetLevel, clearAllTimers]);

  const finishCascadeAndCheckOutcome = useCallback(
    (latestGrid: Grid) => {
      const currentScore = scoreRef.current;
      const remainingMoves = movesRef.current;

      if (isLevelGoalMet(levelConfig, currentScore, iceRef.current, collectedRef.current)) {
        const moveBonus = remainingMoves * 25;
        const finalScore = currentScore + moveBonus;
        setScore(finalScore);
        scoreRef.current = finalScore;
        onUpdateBestScore(finalScore);

        const stars = calculateStars(finalScore, targetScore);
        const coinReward = 100 + level * 15 + (isBoss ? 75 : 0);
        const xpReward = 100 + level * 10;

        soundEngine.playWinStars(stars);
        onLevelComplete({
          level,
          score: finalScore,
          stars,
          coinReward,
          xpReward,
        });

        onOpenModal({
          emoji: isBoss ? '👑' : '🏆',
          title: isBoss ? t.bossWinTitle : t.levelWinTitle,
          message: t.levelWinMsg(profile.name, finalScore, coinReward, moveBonus),
          stars,
          primaryLabel: level < 100 ? t.nextLevelBtn : t.replayBtn,
          onPrimary: async () => {
            onOpenModal(null);
            await maybeShowInterstitialAfterLevel();
            if (level < 100) {
              onSelectLevel(level + 1);
            } else {
              resetLevel(level);
            }
          },
          secondaryLabel: t.menuLabel,
          onSecondary: async () => {
            onOpenModal(null);
            await maybeShowInterstitialAfterLevel();
            onExitToMenu();
          },
        });
        setBusyState(false);
        return;
      }

      if (remainingMoves <= 0) {
        soundEngine.playLose();
        const canAffordContinue = profile.coins >= EXTRA_MOVES_COST;
        const canWatchAd = isAdMobNativeAvailable();
        onOpenModal({
          emoji: '🍬',
          title: t.noMovesTitle,
          message: t.noMovesMsg(currentScore, targetScore),
          primaryLabel: t.retryBtn,
          onPrimary: () => resetLevel(level),
          secondaryLabel: canAffordContinue ? t.buyMovesBtn(EXTRA_MOVES_COST) : t.menuLabel,
          onSecondary: canAffordContinue
            ? () => {
                if (onSpendCoins(EXTRA_MOVES_COST)) {
                  onOpenModal(null);
                  setMovesLeft(5);
                  movesRef.current = 5;
                  setBusyState(false);
                }
              }
            : () => {
                onOpenModal(null);
                onExitToMenu();
              },
          tertiaryLabel: canWatchAd ? t.watchAdMovesBtn : undefined,
          onTertiary: canWatchAd
            ? async () => {
                const rewarded = await showRewardedAd();
                if (rewarded) {
                  soundEngine.playWin();
                  onOpenModal(null);
                  setMovesLeft(5);
                  movesRef.current = 5;
                  setBusyState(false);
                } else {
                  showToast(t.adUnavailableMsg);
                }
              }
            : undefined,
        });
        setBusyState(false);
        return;
      }

      if (!findValidMove(latestGrid)) {
        showToast(t.shufflingBoard);
        schedule(() => {
          const reshuffled = createInitialBoard();
          setGrid(reshuffled);
          gridRef.current = reshuffled;
          setBusyState(false);
        }, 480);
        return;
      }

      setBusyState(false);
    },
    [
      isBoss,
      level,
      levelConfig,
      onExitToMenu,
      onLevelComplete,
      onOpenModal,
      onSelectLevel,
      onSpendCoins,
      onUpdateBestScore,
      profile.coins,
      profile.name,
      resetLevel,
      schedule,
      showToast,
      t,
      targetScore,
    ]
  );

  const runCascade = useCallback(
    (workingGrid: Grid, step = 0, preferredCoords: Coord[] = []) => {
      const matchResult = findMatches(workingGrid, preferredCoords);
      if (matchResult.matchedKeys.size === 0 || step > 14) {
        const settled = workingGrid.map((row) =>
          row.map((cell) => (cell ? { ...cell, isNew: false } : null))
        );
        setGrid(settled);
        gridRef.current = settled;
        finishCascadeAndCheckOutcome(settled);
        return;
      }

      const blastKeys = expandSpecialBlasts(workingGrid, matchResult.matchedKeys);
      const blastCoords: Coord[] = Array.from(blastKeys).map((k) => {
        const [r, c] = k.split(',').map(Number);
        return { r, c };
      });

      const points = blastCoords.length * 20 * (step + 1);
      const updatedScore = scoreRef.current + points;
      setScore(updatedScore);
      scoreRef.current = updatedScore;
      onUpdateBestScore(updatedScore);

      const triggeredSpecial = blastKeys.size > matchResult.matchedKeys.size;
      if (triggeredSpecial) {
        soundEngine.playBlast();
        spawnBeamsForCells(blastCoords, workingGrid);
      } else {
        soundEngine.playMatch(step);
      }

      const hasBombSpawn = matchResult.spawns.some((s) => s.special === 'bomb');
      const hasStripeSpawn = matchResult.spawns.some(
        (s) => s.special === 'striped_h' || s.special === 'striped_v'
      );

      if (hasBombSpawn) {
        showToast(t.powerCandy);
      } else if (hasStripeSpawn) {
        showToast(t.stripedCandy);
      } else if (step >= 1) {
        showToast(t.combo(step + 1));
      } else if (blastCoords.length >= 5) {
        showToast(t.delicious);
      }

      const anchor = blastCoords[Math.floor(blastCoords.length / 2)];
      if (anchor) {
        spawnFloatingText(
          anchor.r,
          anchor.c,
          step >= 1 ? `${t.combo(step + 1)} +${points}` : `+${points}`,
          step >= 1 || hasBombSpawn
        );
      }

      spawnParticles(blastCoords, workingGrid);
      applyClearedEffects(blastCoords, workingGrid);
      setMatchedKeys(blastKeys);

      schedule(() => {
        const cleared = cloneGrid(workingGrid);
        blastCoords.forEach(({ r, c }) => {
          cleared[r][c] = null;
        });

        matchResult.spawns.forEach((sp) => {
          cleared[sp.r][sp.c] = {
            id: `sp_${Date.now()}_${sp.r}_${sp.c}_${Math.random()}`,
            color: sp.color,
            shape: sp.shape,
            special: sp.special,
            isNew: false,
          };
        });

        const refilled = applyGravityAndRefill(cleared);
        setMatchedKeys(new Set());
        setGrid(refilled);
        gridRef.current = refilled;

        schedule(() => {
          runCascade(refilled, step + 1);
        }, 230);
      }, 210);
    },
    [
      applyClearedEffects,
      finishCascadeAndCheckOutcome,
      onUpdateBestScore,
      schedule,
      showToast,
      spawnBeamsForCells,
      spawnFloatingText,
      spawnParticles,
      t,
    ]
  );

  const triggerBlastKeys = useCallback(
    (workingGrid: Grid, keys: Set<string>, label: string, anchor: Coord, bigShake = false) => {
      const expanded = expandSpecialBlasts(workingGrid, keys);
      const coords = Array.from(expanded).map((k) => {
        const [r, c] = k.split(',').map(Number);
        return { r, c };
      });
      const pts = coords.length * 30;
      const nextScore = scoreRef.current + pts;
      setScore(nextScore);
      scoreRef.current = nextScore;
      onUpdateBestScore(nextScore);

      soundEngine.playBlast();
      if (bigShake) triggerShake();
      spawnBeamsForCells(coords, workingGrid);
      showToast(label);
      spawnFloatingText(anchor.r, anchor.c, `+${pts}`, true);
      spawnParticles(coords, workingGrid);
      applyClearedEffects(coords, workingGrid);
      setMatchedKeys(expanded);

      schedule(() => {
        const cleared = cloneGrid(workingGrid);
        coords.forEach(({ r, c }) => {
          cleared[r][c] = null;
        });
        const refilled = applyGravityAndRefill(cleared);
        setMatchedKeys(new Set());
        setGrid(refilled);
        gridRef.current = refilled;

        schedule(() => {
          runCascade(refilled, 1);
        }, 230);
      }, 220);
    },
    [
      applyClearedEffects,
      onUpdateBestScore,
      runCascade,
      schedule,
      showToast,
      spawnBeamsForCells,
      spawnFloatingText,
      spawnParticles,
      triggerShake,
    ]
  );

  const performSwap = useCallback(
    (r1: number, c1: number, r2: number, c2: number) => {
      if (busyRef.current) return;
      const curr = gridRef.current;
      const a = curr[r1]?.[c1];
      const b = curr[r2]?.[c2];
      if (!a || !b) return;

      setBusyState(true);
      setSelected(null);
      setHintKeys(new Set());
      soundEngine.unlock();
      soundEngine.playSwap();

      const swapped = cloneGrid(curr);
      swapped[r1][c1] = { ...b, isNew: false };
      swapped[r2][c2] = { ...a, isNew: false };
      setGrid(swapped);
      gridRef.current = swapped;

      // Double rainbow bomb -> Clear entire board!
      if (a.special === 'bomb' && b.special === 'bomb') {
        const nextMoves = Math.max(0, movesRef.current - 1);
        setMovesLeft(nextMoves);
        movesRef.current = nextMoves;
        const allKeys = new Set<string>();
        for (let r = 0; r < BOARD_SIZE; r++) {
          for (let c = 0; c < BOARD_SIZE; c++) allKeys.add(`${r},${c}`);
        }
        schedule(() => triggerBlastKeys(swapped, allKeys, t.megaBlast, { r: r2, c: c2 }, true), 140);
        return;
      }

      // Rainbow bomb + normal/striped candy -> Clear all candies of that color!
      if (a.special === 'bomb' || b.special === 'bomb') {
        const nextMoves = Math.max(0, movesRef.current - 1);
        setMovesLeft(nextMoves);
        movesRef.current = nextMoves;

        const targetCandy = a.special === 'bomb' ? b : a;
        const bombCoord = a.special === 'bomb' ? { r: r2, c: c2 } : { r: r1, c: c1 };
        const colorKeys = new Set<string>([`${bombCoord.r},${bombCoord.c}`]);
        for (let r = 0; r < BOARD_SIZE; r++) {
          for (let c = 0; c < BOARD_SIZE; c++) {
            if (swapped[r][c]?.color === targetCandy.color) {
              colorKeys.add(`${r},${c}`);
            }
          }
        }
        schedule(() => triggerBlastKeys(swapped, colorKeys, t.colorBomb, bombCoord, true), 140);
        return;
      }

      // Striped + Striped -> Cross blast!
      if (
        (a.special === 'striped_h' || a.special === 'striped_v') &&
        (b.special === 'striped_h' || b.special === 'striped_v')
      ) {
        const nextMoves = Math.max(0, movesRef.current - 1);
        setMovesLeft(nextMoves);
        movesRef.current = nextMoves;
        const crossKeys = new Set<string>();
        for (let x = 0; x < BOARD_SIZE; x++) crossKeys.add(`${r2},${x}`);
        for (let y = 0; y < BOARD_SIZE; y++) crossKeys.add(`${y},${c2}`);
        schedule(() => triggerBlastKeys(swapped, crossKeys, t.megaBlast, { r: r2, c: c2 }, true), 140);
        return;
      }

      schedule(() => {
        const check = findMatches(swapped, [
          { r: r1, c: c1 },
          { r: r2, c: c2 },
        ]);
        if (check.matchedKeys.size === 0) {
          soundEngine.playInvalid();
          setGrid(curr);
          gridRef.current = curr;
          setBusyState(false);
          return;
        }

        const nextMoves = Math.max(0, movesRef.current - 1);
        setMovesLeft(nextMoves);
        movesRef.current = nextMoves;
        runCascade(swapped, 0, [
          { r: r1, c: c1 },
          { r: r2, c: c2 },
        ]);
      }, 150);
    },
    [runCascade, schedule, t.colorBomb, t.megaBlast, triggerBlastKeys]
  );

  const handleCellTap = useCallback(
    (r: number, c: number) => {
      if (busyRef.current) return;
      soundEngine.unlock();
      const curr = gridRef.current;
      const cell = curr[r]?.[c];
      if (!cell) return;

      if (hammerMode) {
        if (freeHammerUsed && !onSpendCoins(HAMMER_COIN_COST)) {
          setHammerMode(false);
          showToast(t.notEnoughCoins);
          return;
        }
        setHammerMode(false);
        if (!freeHammerUsed) setFreeHammerUsed(true);
        setBusyState(true);
        soundEngine.playHammer();
        const keySet = new Set<string>([`${r},${c}`]);
        triggerBlastKeys(curr, keySet, t.hammerLabel + '!', { r, c });
        return;
      }

      // Direct tap on a Rainbow Bomb blasts 3x3!
      if (cell.special === 'bomb' && !selected) {
        setBusyState(true);
        const nextMoves = Math.max(0, movesRef.current - 1);
        setMovesLeft(nextMoves);
        movesRef.current = nextMoves;
        triggerBlastKeys(curr, new Set([`${r},${c}`]), t.powerCandy, { r, c }, true);
        return;
      }

      if (!selected) {
        soundEngine.playSelect();
        setSelected({ r, c });
        return;
      }

      if (selected.r === r && selected.c === c) {
        setSelected(null);
        return;
      }

      const dist = Math.abs(selected.r - r) + Math.abs(selected.c - c);
      if (dist === 1) {
        performSwap(selected.r, selected.c, r, c);
      } else {
        soundEngine.playSelect();
        setSelected({ r, c });
      }
    },
    [
      freeHammerUsed,
      hammerMode,
      onSpendCoins,
      performSwap,
      selected,
      showToast,
      t.hammerLabel,
      t.notEnoughCoins,
      t.powerCandy,
      triggerBlastKeys,
    ]
  );

  const handleHammerClick = () => {
    if (busyRef.current) return;
    if (hammerMode) {
      setHammerMode(false);
      return;
    }
    if (freeHammerUsed && profile.coins < HAMMER_COIN_COST) {
      showToast(t.notEnoughCoins);
      return;
    }
    setHammerMode(true);
    setSelected(null);
    showToast(t.hammerPrompt);
  };

  const handleShuffleClick = () => {
    if (busyRef.current) return;
    if (freeShuffleUsed) {
      if (!onSpendCoins(SHUFFLE_COIN_COST)) {
        showToast(t.notEnoughCoins);
        return;
      }
    } else {
      setFreeShuffleUsed(true);
    }
    soundEngine.playSwap();
    const reshuffled = createInitialBoard();
    setGrid(reshuffled);
    gridRef.current = reshuffled;
    setSelected(null);
    setHintKeys(new Set());
    showToast(t.shufflingBoard.split('—')[0].trim());
  };

  const handleHintClick = () => {
    if (busyRef.current) return;
    const move = findValidMove(gridRef.current);
    if (!move) {
      handleShuffleClick();
      return;
    }
    soundEngine.playSelect();
    setHintKeys(new Set([`${move[0].r},${move[0].c}`, `${move[1].r},${move[1].c}`]));
    showToast(t.tryThisMove);
    schedule(() => setHintKeys(new Set()), 2000);
  };

  const iceRemaining = iceGrid.reduce(
    (sum, row) => sum + row.reduce((rSum, cell) => rSum + (cell > 0 ? 1 : 0), 0),
    0
  );

  const modeLabel =
    levelConfig.mode === 'boss'
      ? t.modeBoss
      : levelConfig.mode === 'ice'
        ? t.modeIce
        : levelConfig.mode === 'orders'
          ? t.modeOrders
          : t.modeScore;

  const progressPct = Math.min(100, Math.round((score / targetScore) * 100));
  const liveStars =
    score >= targetScore
      ? calculateStars(score, targetScore)
      : score >= targetScore * 0.65
        ? 2
        : score >= targetScore * 0.35
          ? 1
          : 0;

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        {/* Left/Top HUD Panel */}
        <aside className="lg:col-span-4 bg-[#2a134e]/90 border border-white/20 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-purple-950 border border-white/20 flex items-center justify-center text-lg shrink-0">
                {profile.avatar}
              </span>
              <div className="min-w-0">
                <div className="text-[11px] text-purple-200/75 truncate">
                  {profile.name} · {modeLabel}
                </div>
                <div className="font-display font-black text-base text-amber-200 flex items-center gap-1.5">
                  <span>
                    {t.levelLabel} {level}
                  </span>
                  {isBoss && <Crown className="w-4 h-4 text-amber-300" />}
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-b from-amber-200 to-amber-400 text-[#4c1d43] font-display font-black text-xs tabular-nums shadow-[0_2px_0_#b45309] shrink-0">
              <span aria-hidden="true">🪙</span>
              <span>{profile.coins.toLocaleString()}</span>
            </div>
          </div>

          {/* Target & Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-purple-100">
                {t.targetLabel}:{' '}
                <span className="text-amber-200 tabular-nums">{targetScore.toLocaleString()}</span>
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= liveStars ? 'fill-amber-300 text-amber-300' : 'text-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="h-3 rounded-full bg-[#15082b] border border-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-teal-300 transition-[width] duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Extra Level Objectives (Ice & Candy Orders) */}
          {(levelConfig.totalIce > 0 || levelConfig.orders.length > 0) && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-2xl bg-white/8 border border-white/10 px-3 py-2.5">
              {levelConfig.totalIce > 0 && (
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-100">
                  <Snowflake className="w-4 h-4 text-cyan-300" />
                  <span>{t.iceLeft}:</span>
                  {iceRemaining === 0 ? (
                    <Check className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <span className="tabular-nums text-cyan-200">{iceRemaining}</span>
                  )}
                </div>
              )}

              {levelConfig.orders.map((order) => {
                const count = collectedColors[order.color] || 0;
                const done = count >= order.target;
                return (
                  <div
                    key={order.color}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-white"
                  >
                    <div className="w-5 h-5 shrink-0">
                      <CandyPiece
                        candy={{
                          id: `ord_${order.color}`,
                          color: order.color,
                          shape: order.shape,
                          special: 'none',
                        }}
                      />
                    </div>
                    {done ? (
                      <Check className="w-4 h-4 text-emerald-300" />
                    ) : (
                      <span className="tabular-nums text-amber-200">
                        {Math.min(count, order.target)}/{order.target}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Score & Moves Counters */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-white/8 border border-white/10 p-2.5 text-center">
              <div className="text-[11px] text-purple-200/75">{t.scoreLabel}</div>
              <div className="font-display font-black text-lg text-white tabular-nums">
                {score.toLocaleString()}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-2.5 text-center ${
                movesLeft <= 5
                  ? 'bg-rose-500/25 border-rose-300/50'
                  : 'bg-white/8 border-white/10'
              }`}
            >
              <div className="text-[11px] text-purple-200/75">{t.movesLabel}</div>
              <div
                className={`font-display font-black text-lg tabular-nums ${
                  movesLeft <= 5 ? 'text-rose-200' : 'text-amber-200'
                }`}
              >
                {movesLeft}
              </div>
            </div>

            <div className="rounded-2xl bg-white/8 border border-white/10 p-2.5 text-center">
              <div className="text-[11px] text-purple-200/75">{t.bestLabel}</div>
              <div className="font-display font-black text-lg text-teal-200 tabular-nums">
                {profile.bestScore.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Power-ups */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleHammerClick}
              disabled={busy}
              className={`rounded-2xl py-2.5 px-2 border text-center transition-all cursor-pointer disabled:opacity-50 ${
                hammerMode
                  ? 'bg-amber-300 text-[#4b1a4d] border-amber-100 ring-2 ring-amber-200'
                  : 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
              }`}
            >
              <Hammer className="w-4 h-4 mx-auto mb-1" />
              <div className="text-[11px] font-bold leading-tight">{t.hammerLabel}</div>
              <div className="text-[10px] opacity-80 mt-0.5 tabular-nums">
                {freeHammerUsed ? `🪙 ${HAMMER_COIN_COST}` : t.freeLabel}
              </div>
            </button>

            <button
              type="button"
              onClick={handleShuffleClick}
              disabled={busy}
              className="rounded-2xl py-2.5 px-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white text-center transition-all cursor-pointer disabled:opacity-50"
            >
              <Shuffle className="w-4 h-4 mx-auto mb-1" />
              <div className="text-[11px] font-bold leading-tight">{t.shuffleLabel}</div>
              <div className="text-[10px] opacity-80 mt-0.5 tabular-nums">
                {freeShuffleUsed ? `🪙 ${SHUFFLE_COIN_COST}` : t.freeLabel}
              </div>
            </button>

            <button
              type="button"
              onClick={handleHintClick}
              disabled={busy}
              className="rounded-2xl py-2.5 px-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white text-center transition-all cursor-pointer disabled:opacity-50"
            >
              <Lightbulb className="w-4 h-4 mx-auto mb-1 text-amber-300" />
              <div className="text-[11px] font-bold leading-tight">{t.hintLabel}</div>
              <div className="text-[10px] opacity-80 mt-0.5">{t.freeLabel}</div>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                clearAllTimers();
                onExitToMenu();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Menu className="w-3.5 h-3.5" />
              <span>{t.menuLabel}</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 text-teal-300" />
              <span>{t.guideBtn}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {profile.soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-purple-300" />
              )}
            </button>
          </div>
        </aside>

        {/* Main 8x8 Board Stage */}
        <section className="lg:col-span-8 flex flex-col items-center">
          <p className="text-xs text-purple-200/80 mb-2.5 text-center">{t.swipeHint}</p>

          <div
            className={`relative w-full max-w-[500px] aspect-square p-2.5 sm:p-3.5 rounded-3xl bg-gradient-to-br from-[#230e42] to-[#120626] border-2 border-purple-300/45 shadow-[0_14px_40px_rgba(6,2,18,0.75)] ${
              shaking ? 'animate-board-shake' : ''
            }`}
          >
            {/* Toast Banner */}
            {toastMsg && (
              <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-gradient-to-b from-amber-200 to-amber-400 text-[#4b1a4d] font-display font-black text-xs sm:text-sm shadow-lg whitespace-nowrap">
                {toastMsg}
              </div>
            )}

            {/* 8x8 Grid */}
            <div className="grid grid-cols-8 gap-1 sm:gap-1.5 w-full h-full touch-none select-none">
              {grid.map((row, r) =>
                row.map((candy, c) => {
                  const key = `${r},${c}`;
                  const isSelected = selected?.r === r && selected?.c === c;
                  const isMatched = matchedKeys.has(key);
                  const isHinted = hintKeys.has(key);
                  const checkerDark = (r + c) % 2 === 1;
                  const iceLevel = iceGrid[r]?.[c] || 0;

                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={`Row ${r + 1} Column ${c + 1}${candy ? ` ${candy.color}` : ''}${iceLevel > 0 ? ` iced` : ''}`}
                      onPointerDown={(e) => {
                        if (busyRef.current) return;
                        e.preventDefault();
                        dragOriginRef.current = { r, c, x: e.clientX, y: e.clientY };
                      }}
                      onPointerUp={(e) => {
                        const origin = dragOriginRef.current;
                        dragOriginRef.current = null;
                        if (!origin || busyRef.current) return;
                        const dx = e.clientX - origin.x;
                        const dy = e.clientY - origin.y;
                        const threshold = 16;

                        if (Math.max(Math.abs(dx), Math.abs(dy)) >= threshold) {
                          const dr = Math.abs(dx) > Math.abs(dy) ? 0 : dy > 0 ? 1 : -1;
                          const dc = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : -1) : 0;
                          const nr = origin.r + dr;
                          const nc = origin.c + dc;
                          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
                            performSwap(origin.r, origin.c, nr, nc);
                            return;
                          }
                        }
                        handleCellTap(origin.r, origin.c);
                      }}
                      onPointerCancel={() => {
                        dragOriginRef.current = null;
                      }}
                      onClick={(e) => {
                        if (e.detail === 0) {
                          handleCellTap(r, c);
                        }
                      }}
                      className={`relative aspect-square rounded-lg sm:rounded-xl p-0.5 flex items-center justify-center transition-transform cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-amber-300 ${
                        iceLevel === 2
                          ? 'bg-gradient-to-br from-cyan-200/75 via-sky-300/60 to-cyan-500/65 ring-2 ring-cyan-100/90 shadow-[inset_0_2px_6px_rgba(255,255,255,0.75)]'
                          : iceLevel === 1
                            ? 'bg-gradient-to-br from-cyan-200/45 to-sky-400/35 ring-1 ring-cyan-200/75 shadow-[inset_0_2px_4px_rgba(255,255,255,0.45)]'
                            : checkerDark
                              ? 'bg-[#3b1b6b]/95 shadow-[inset_0_2px_4px_rgba(255,255,255,0.12)]'
                              : 'bg-[#4f268a]/95 shadow-[inset_0_2px_4px_rgba(255,255,255,0.18)]'
                      } ${
                        isSelected
                          ? 'ring-2 ring-amber-300 scale-105 z-10'
                          : hammerMode
                            ? 'hover:ring-2 hover:ring-rose-300'
                            : ''
                      }`}
                    >
                      {candy && (
                        <CandyPiece
                          key={candy.id}
                          candy={candy}
                          isSelected={isSelected}
                          isMatched={isMatched}
                          isHinted={isHinted}
                        />
                      )}

                      {iceLevel > 0 && (
                        <span
                          className="pointer-events-none absolute top-0.5 right-0.5 text-[9px] leading-none text-cyan-50 drop-shadow"
                          aria-hidden="true"
                        >
                          {iceLevel === 2 ? '❄️2' : '❄️'}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Laser Beams Layer */}
            <div className="pointer-events-none absolute inset-3 overflow-hidden">
              {beams.map((beam) => {
                const posPct = ((beam.index + 0.5) / BOARD_SIZE) * 100;
                return beam.dir === 'h' ? (
                  <div
                    key={beam.id}
                    className="absolute left-0 right-0 h-3 -mt-1.5 rounded-full animate-beam-h"
                    style={{
                      top: `${posPct}%`,
                      background: `linear-gradient(90deg, transparent, ${beam.color}, #ffffff, ${beam.color}, transparent)`,
                      boxShadow: `0 0 18px ${beam.color}`,
                    }}
                  />
                ) : (
                  <div
                    key={beam.id}
                    className="absolute top-0 bottom-0 w-3 -ml-1.5 rounded-full animate-beam-v"
                    style={{
                      left: `${posPct}%`,
                      background: `linear-gradient(180deg, transparent, ${beam.color}, #ffffff, ${beam.color}, transparent)`,
                      boxShadow: `0 0 18px ${beam.color}`,
                    }}
                  />
                );
              })}
            </div>

            {/* Particle Bursts & Floating Score Layer */}
            <div className="pointer-events-none absolute inset-3 overflow-hidden">
              {particles.map((burst) => {
                const topPct = ((burst.r + 0.5) / BOARD_SIZE) * 100;
                const leftPct = ((burst.c + 0.5) / BOARD_SIZE) * 100;
                const angles = [0, 60, 120, 180, 240, 300];
                return (
                  <div
                    key={burst.id}
                    className="absolute"
                    style={{ top: `${topPct}%`, left: `${leftPct}%` }}
                  >
                    {angles.map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const tx = `${Math.round(Math.cos(rad) * 32)}px`;
                      const ty = `${Math.round(Math.sin(rad) * 32)}px`;
                      return (
                        <span
                          key={deg}
                          className="absolute w-2 h-2 rounded-full animate-particle"
                          style={
                            {
                              backgroundColor: burst.color,
                              '--tx': tx,
                              '--ty': ty,
                            } as React.CSSProperties
                          }
                        />
                      );
                    })}
                  </div>
                );
              })}

              {floatingScores.map((fs) => {
                const topPct = ((fs.r + 0.4) / BOARD_SIZE) * 100;
                const leftPct = ((fs.c + 0.5) / BOARD_SIZE) * 100;
                return (
                  <div
                    key={fs.id}
                    className={`absolute font-display font-black text-sm sm:text-base whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] animate-float-score ${
                      fs.accent ? 'text-amber-300' : 'text-white'
                    }`}
                    style={{ top: `${topPct}%`, left: `${leftPct}%` }}
                  >
                    {fs.text}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
