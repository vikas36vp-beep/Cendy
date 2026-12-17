import type {
  Candy,
  CandyColor,
  CandyShape,
  ColorOrder,
  Coord,
  Grid,
  LevelConfig,
  SpecialType,
  StartBoosters,
} from '../types/game';

export const BOARD_SIZE = 8;

export const CANDY_TYPES: Array<{ color: CandyColor; shape: CandyShape }> = [
  { color: 'red', shape: 'heart' },
  { color: 'orange', shape: 'drop' },
  { color: 'yellow', shape: 'star' },
  { color: 'green', shape: 'hex' },
  { color: 'blue', shape: 'diamond' },
  { color: 'purple', shape: 'round' },
];

export const CANDY_HEX_COLORS: Record<CandyColor, string> = {
  red: '#ff4270',
  orange: '#ff9632',
  yellow: '#ffd83d',
  green: '#26dc8e',
  blue: '#38afff',
  purple: '#b66cff',
};

let idCounter = 1;
const nextId = () => `c_${Date.now().toString(36)}_${idCounter++}`;

export function randomCandy(special: SpecialType = 'none', isNew = false): Candy {
  const pick = CANDY_TYPES[Math.floor(Math.random() * CANDY_TYPES.length)];
  return {
    id: nextId(),
    color: pick.color,
    shape: pick.shape,
    special,
    isNew,
  };
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function sameCandyColor(a: Candy | null, b: Candy | null): boolean {
  if (!a || !b) return false;
  if (a.special === 'bomb' || b.special === 'bomb') return false;
  return a.color === b.color;
}

export interface MatchResult {
  matchedKeys: Set<string>;
  spawns: Array<{
    r: number;
    c: number;
    special: SpecialType;
    color: CandyColor;
    shape: CandyShape;
  }>;
}

interface Run {
  cells: Coord[];
  dir: 'h' | 'v';
  color: CandyColor;
  shape: CandyShape;
}

export function findMatches(grid: Grid, preferredCoords: Coord[] = []): MatchResult {
  const hRuns: Run[] = [];
  const vRuns: Run[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    let c = 0;
    while (c < BOARD_SIZE) {
      const start = grid[r][c];
      if (!start || start.special === 'bomb') {
        c++;
        continue;
      }
      let end = c + 1;
      while (end < BOARD_SIZE && sameCandyColor(start, grid[r][end])) {
        end++;
      }
      if (end - c >= 3) {
        const cells: Coord[] = [];
        for (let k = c; k < end; k++) cells.push({ r, c: k });
        hRuns.push({ cells, dir: 'h', color: start.color, shape: start.shape });
      }
      c = end;
    }
  }

  for (let c = 0; c < BOARD_SIZE; c++) {
    let r = 0;
    while (r < BOARD_SIZE) {
      const start = grid[r][c];
      if (!start || start.special === 'bomb') {
        r++;
        continue;
      }
      let end = r + 1;
      while (end < BOARD_SIZE && sameCandyColor(start, grid[end][c])) {
        end++;
      }
      if (end - r >= 3) {
        const cells: Coord[] = [];
        for (let k = r; k < end; k++) cells.push({ r: k, c });
        vRuns.push({ cells, dir: 'v', color: start.color, shape: start.shape });
      }
      r = end;
    }
  }

  const allRuns = [...hRuns, ...vRuns];
  const matchedKeys = new Set<string>();
  const spawns: MatchResult['spawns'] = [];
  const spawnedAt = new Set<string>();

  if (allRuns.length === 0) {
    return { matchedKeys, spawns };
  }

  // Group intersecting runs of same color
  const hKeys = hRuns.map((run) => new Set(run.cells.map((p) => `${p.r},${p.c}`)));
  const vKeys = vRuns.map((run) => new Set(run.cells.map((p) => `${p.r},${p.c}`)));

  const usedH = new Set<number>();
  const usedV = new Set<number>();

  // Check L/T intersections first -> spawn bomb
  for (let hi = 0; hi < hRuns.length; hi++) {
    for (let vi = 0; vi < vRuns.length; vi++) {
      if (hRuns[hi].color !== vRuns[vi].color) continue;
      for (const key of hKeys[hi]) {
        if (vKeys[vi].has(key)) {
          usedH.add(hi);
          usedV.add(vi);
          const [r, c] = key.split(',').map(Number);
          if (!spawnedAt.has(key)) {
            spawnedAt.add(key);
            spawns.push({
              r,
              c,
              special: 'bomb',
              color: hRuns[hi].color,
              shape: hRuns[hi].shape,
            });
          }
          break;
        }
      }
    }
  }

  const pickSpawnCell = (run: Run): Coord => {
    for (const pref of preferredCoords) {
      if (run.cells.some((p) => p.r === pref.r && p.c === pref.c)) {
        return pref;
      }
    }
    return run.cells[Math.floor(run.cells.length / 2)];
  };

  allRuns.forEach((run, idx) => {
    for (const cell of run.cells) {
      matchedKeys.add(`${cell.r},${cell.c}`);
    }
    const isH = idx < hRuns.length;
    const localIdx = isH ? idx : idx - hRuns.length;
    if ((isH && usedH.has(localIdx)) || (!isH && usedV.has(localIdx))) {
      return;
    }

    if (run.cells.length >= 5) {
      const target = pickSpawnCell(run);
      const key = `${target.r},${target.c}`;
      if (!spawnedAt.has(key)) {
        spawnedAt.add(key);
        spawns.push({
          r: target.r,
          c: target.c,
          special: 'bomb',
          color: run.color,
          shape: run.shape,
        });
      }
    } else if (run.cells.length === 4) {
      const target = pickSpawnCell(run);
      const key = `${target.r},${target.c}`;
      if (!spawnedAt.has(key)) {
        spawnedAt.add(key);
        spawns.push({
          r: target.r,
          c: target.c,
          special: run.dir === 'h' ? 'striped_v' : 'striped_h',
          color: run.color,
          shape: run.shape,
        });
      }
    }
  });

  return { matchedKeys, spawns };
}

/**
 * Expands matched cells to trigger chain reactions from striped candies and bombs.
 */
export function expandSpecialBlasts(grid: Grid, initialKeys: Set<string>): Set<string> {
  const result = new Set<string>(initialKeys);
  const queue = Array.from(initialKeys);
  const triggeredSpecials = new Set<string>();

  while (queue.length > 0) {
    const key = queue.shift()!;
    if (triggeredSpecials.has(key)) continue;
    const [r, c] = key.split(',').map(Number);
    const candy = grid[r]?.[c];
    if (!candy || candy.special === 'none') continue;

    triggeredSpecials.add(key);

    if (candy.special === 'striped_h') {
      for (let x = 0; x < BOARD_SIZE; x++) {
        const nextKey = `${r},${x}`;
        if (!result.has(nextKey)) {
          result.add(nextKey);
          queue.push(nextKey);
        }
      }
    } else if (candy.special === 'striped_v') {
      for (let y = 0; y < BOARD_SIZE; y++) {
        const nextKey = `${y},${c}`;
        if (!result.has(nextKey)) {
          result.add(nextKey);
          queue.push(nextKey);
        }
      }
    } else if (candy.special === 'bomb') {
      for (let y = Math.max(0, r - 1); y <= Math.min(BOARD_SIZE - 1, r + 1); y++) {
        for (let x = Math.max(0, c - 1); x <= Math.min(BOARD_SIZE - 1, c + 1); x++) {
          const nextKey = `${y},${x}`;
          if (!result.has(nextKey)) {
            result.add(nextKey);
            queue.push(nextKey);
          }
        }
      }
    }
  }

  return result;
}

export function findValidMove(grid: Grid): [Coord, Coord] | null {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const current = grid[r][c];
      if (!current) continue;

      const neighbors: Coord[] = [
        { r, c: c + 1 },
        { r: r + 1, c },
      ];

      for (const n of neighbors) {
        if (n.r >= BOARD_SIZE || n.c >= BOARD_SIZE) continue;
        const target = grid[n.r][n.c];
        if (!target) continue;

        if (current.special === 'bomb' || target.special === 'bomb') {
          return [{ r, c }, n];
        }

        const testGrid = cloneGrid(grid);
        testGrid[r][c] = target;
        testGrid[n.r][n.c] = current;
        if (findMatches(testGrid).matchedKeys.size > 0) {
          return [{ r, c }, n];
        }
      }
    }
  }
  return null;
}

export function createInitialBoard(boosters?: StartBoosters): Grid {
  let built: Grid | null = null;
  for (let attempt = 0; attempt < 80; attempt++) {
    const grid: Grid = Array.from({ length: BOARD_SIZE }, () =>
      Array<Candy | null>(BOARD_SIZE).fill(null)
    );
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const forbidden = new Set<CandyColor>();
        if (
          c >= 2 &&
          grid[r][c - 1] &&
          grid[r][c - 2] &&
          grid[r][c - 1]!.color === grid[r][c - 2]!.color
        ) {
          forbidden.add(grid[r][c - 1]!.color);
        }
        if (
          r >= 2 &&
          grid[r - 1][c] &&
          grid[r - 2][c] &&
          grid[r - 1][c]!.color === grid[r - 2][c]!.color
        ) {
          forbidden.add(grid[r - 1][c]!.color);
        }

        const options = CANDY_TYPES.filter((t) => !forbidden.has(t.color));
        const pick = options[Math.floor(Math.random() * options.length)];
        grid[r][c] = {
          id: nextId(),
          color: pick.color,
          shape: pick.shape,
          special: 'none',
          isNew: true,
        };
      }
    }

    if (findMatches(grid).matchedKeys.size === 0 && findValidMove(grid)) {
      built = grid;
      break;
    }
  }

  const finalGrid = built || createFallbackBoard();

  if (boosters) {
    const usedCoords = new Set<string>();
    const pickFreeCoord = (): Coord => {
      for (let tries = 0; tries < 50; tries++) {
        const r = 1 + Math.floor(Math.random() * (BOARD_SIZE - 2));
        const c = 1 + Math.floor(Math.random() * (BOARD_SIZE - 2));
        const k = `${r},${c}`;
        if (!usedCoords.has(k)) {
          usedCoords.add(k);
          return { r, c };
        }
      }
      return { r: 3, c: 3 };
    };

    if (boosters.startBomb) {
      const { r, c } = pickFreeCoord();
      const target = finalGrid[r][c];
      if (target) {
        finalGrid[r][c] = { ...target, special: 'bomb' };
      }
    }

    if (boosters.startStripes) {
      const p1 = pickFreeCoord();
      const p2 = pickFreeCoord();
      if (finalGrid[p1.r][p1.c]) {
        finalGrid[p1.r][p1.c] = { ...finalGrid[p1.r][p1.c]!, special: 'striped_h' };
      }
      if (finalGrid[p2.r][p2.c]) {
        finalGrid[p2.r][p2.c] = { ...finalGrid[p2.r][p2.c]!, special: 'striped_v' };
      }
    }
  }

  return finalGrid;
}

function createFallbackBoard(): Grid {
  const grid: Grid = Array.from({ length: BOARD_SIZE }, (_, r) =>
    Array.from({ length: BOARD_SIZE }, (_, c) => {
      const idx = (r * 2 + c) % CANDY_TYPES.length;
      return {
        id: nextId(),
        color: CANDY_TYPES[idx].color,
        shape: CANDY_TYPES[idx].shape,
        special: 'none' as SpecialType,
        isNew: true,
      };
    })
  );
  return grid;
}

export function applyGravityAndRefill(grid: Grid): Grid {
  const next = cloneGrid(grid);
  for (let c = 0; c < BOARD_SIZE; c++) {
    let writeRow = BOARD_SIZE - 1;
    for (let r = BOARD_SIZE - 1; r >= 0; r--) {
      const cell = next[r][c];
      if (cell !== null) {
        next[writeRow][c] = { ...cell, isNew: writeRow !== r };
        if (writeRow !== r) {
          next[r][c] = null;
        }
        writeRow--;
      }
    }
    for (let r = writeRow; r >= 0; r--) {
      next[r][c] = randomCandy('none', true);
    }
  }
  return next;
}

export function goalForLevel(level: number): number {
  const base = 500 + level * 120;
  return level % 10 === 0 ? Math.round(base * 1.15) : base;
}

export function movesForLevel(level: number): number {
  return level % 10 === 0 ? 22 : 25;
}

export function calculateStars(score: number, goal: number): number {
  if (score < goal) return 0;
  if (score >= Math.round(goal * 1.45)) return 3;
  if (score >= Math.round(goal * 1.18)) return 2;
  return 1;
}

function buildIcePattern(level: number): number[][] {
  const ice = Array.from({ length: BOARD_SIZE }, () => Array<number>(BOARD_SIZE).fill(0));
  const pattern = level % 5;
  const thick = level >= 15;

  if (pattern === 0) {
    // Center 2x2 or 4x4 diamond frost
    for (let r = 2; r <= 5; r++) {
      for (let c = 2; c <= 5; c++) {
        if ((r === 2 || r === 5) && (c === 2 || c === 5)) continue;
        ice[r][c] = thick && (r === 3 || r === 4) && (c === 3 || c === 4) ? 2 : 1;
      }
    }
  } else if (pattern === 1) {
    // Bottom 2 rows frost
    for (let r = 6; r < 8; r++) {
      for (let c = 1; c < 7; c++) {
        ice[r][c] = thick && r === 7 && c >= 2 && c <= 5 ? 2 : 1;
      }
    }
  } else if (pattern === 2) {
    // Four corners frost
    const coords = [
      [0, 0], [0, 1], [1, 0],
      [0, 6], [0, 7], [1, 7],
      [6, 0], [7, 0], [7, 1],
      [6, 7], [7, 6], [7, 7],
    ];
    coords.forEach(([r, c]) => {
      ice[r][c] = thick && (r === 0 || r === 7) && (c === 0 || c === 7) ? 2 : 1;
    });
  } else if (pattern === 3) {
    // Cross pattern
    for (let i = 1; i <= 6; i++) {
      ice[3][i] = 1;
      ice[4][i] = 1;
    }
    if (thick) {
      ice[3][3] = 2;
      ice[3][4] = 2;
      ice[4][3] = 2;
      ice[4][4] = 2;
    }
  } else {
    // Checkerboard center
    for (let r = 2; r <= 5; r++) {
      for (let c = 2; c <= 5; c++) {
        if ((r + c) % 2 === 0) {
          ice[r][c] = thick ? 2 : 1;
        }
      }
    }
  }

  return ice;
}

export function getLevelConfig(level: number): LevelConfig {
  const isBoss = level % 10 === 0;
  const targetScore = goalForLevel(level);
  const moves = movesForLevel(level);

  let mode: LevelConfig['mode'] = 'score';
  if (isBoss) {
    mode = 'boss';
  } else if (level >= 3 && level % 3 === 0) {
    mode = 'ice';
  } else if (level >= 5 && level % 2 === 1) {
    mode = 'orders';
  }

  const iceGrid =
    mode === 'ice' || mode === 'boss'
      ? buildIcePattern(level)
      : Array.from({ length: BOARD_SIZE }, () => Array<number>(BOARD_SIZE).fill(0));

  const totalIce = iceGrid.reduce(
    (sum, row) => sum + row.reduce((rSum, cell) => rSum + (cell > 0 ? 1 : 0), 0),
    0
  );

  const orders: ColorOrder[] = [];
  if (mode === 'orders' || mode === 'boss') {
    const count = mode === 'boss' ? 2 : level >= 18 ? 2 : 1;
    const baseAmount = Math.min(28, 10 + Math.floor(level * 0.45));
    for (let i = 0; i < count; i++) {
      const pick = CANDY_TYPES[(level + i * 2) % CANDY_TYPES.length];
      orders.push({
        color: pick.color,
        shape: pick.shape,
        target: baseAmount + i * 3,
      });
    }
  }

  return {
    level,
    mode,
    targetScore,
    moves,
    iceGrid,
    totalIce,
    orders,
  };
}

export function isLevelGoalMet(
  config: LevelConfig,
  score: number,
  iceGrid: number[][],
  collectedColors: Record<CandyColor, number>
): boolean {
  if (score < config.targetScore) return false;
  if (config.totalIce > 0) {
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (iceGrid[r][c] > 0) return false;
      }
    }
  }
  for (const order of config.orders) {
    if ((collectedColors[order.color] || 0) < order.target) return false;
  }
  return true;
}
