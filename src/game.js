export const COLS = 10;
export const ROWS = 20;

const SHAPES = {
  I: [[0, 1], [1, 1], [2, 1], [3, 1]],
  O: [[1, 0], [2, 0], [1, 1], [2, 1]],
  T: [[1, 0], [0, 1], [1, 1], [2, 1]],
  S: [[1, 0], [2, 0], [0, 1], [1, 1]],
  Z: [[0, 0], [1, 0], [1, 1], [2, 1]],
  J: [[0, 0], [0, 1], [1, 1], [2, 1]],
  L: [[2, 0], [0, 1], [1, 1], [2, 1]],
};
export const PIECE_TYPES = Object.keys(SHAPES);

const emptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));
const randomType = (random) => PIECE_TYPES[Math.floor(random() * PIECE_TYPES.length)];
const makePiece = (type) => ({ type, x: type === 'I' ? 3 : 3, y: 0, rotation: 0, cells: SHAPES[type].map(([x, y]) => [x, y]) });

export function createGame(random = Math.random) {
  const activeType = randomType(random);
  return {
    board: emptyBoard(), active: makePiece(activeType), next: randomType(random),
    score: 0, lines: 0, level: 1, status: 'ready',
  };
}

function fits(game, piece) {
  return piece.cells.every(([dx, dy]) => {
    const x = piece.x + dx;
    const y = piece.y + dy;
    return x >= 0 && x < COLS && y < ROWS && (y < 0 || game.board[y][x] === null);
  });
}

export function move(game, dx) {
  if (!game.active || game.status === 'over') return game;
  const candidate = { ...game.active, x: game.active.x + dx };
  return fits(game, candidate) ? { ...game, active: candidate } : game;
}

export function rotate(game) {
  if (!game.active || game.status === 'over') return game;
  const points = game.active.cells;
  const max = Math.max(...points.map(([x]) => x));
  const rotated = points.map(([x, y]) => [max - y, x]);
  const width = Math.max(...rotated.map(([x]) => x));
  const height = Math.max(...rotated.map(([, y]) => y));
  const normalized = rotated.map(([x, y]) => [x - Math.min(...rotated.map(([px]) => px)), y - Math.min(...rotated.map(([, py]) => py))]);
  for (const kick of [0, -1, 1, -2, 2]) {
    const candidate = { ...game.active, x: Math.min(COLS - width - 1, Math.max(0, game.active.x + kick)), cells: normalized, rotation: (game.active.rotation + 1) % 4 };
    if (fits(game, candidate)) return { ...game, active: candidate };
  }
  return game;
}

export function lockPiece(game, random = Math.random) {
  if (!game.active) return game;
  const board = game.board.map((row) => [...row]);
  for (const [dx, dy] of game.active.cells) {
    const x = game.active.x + dx;
    const y = game.active.y + dy;
    if (y < 0) return { ...game, status: 'over', active: null };
    board[y][x] = game.active.type;
  }
  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const cleared = ROWS - remaining.length;
  const nextBoard = [...Array.from({ length: cleared }, () => Array(COLS).fill(null)), ...remaining];
  const lines = game.lines + cleared;
  const level = Math.floor(lines / 10) + 1;
  const points = [0, 100, 300, 500, 800][cleared] ?? 0;
  const active = makePiece(game.next);
  const result = {
    ...game, board: nextBoard, active, next: randomType(random),
    lines, level, score: game.score + points * game.level,
  };
  return fits(result, active) ? result : { ...result, active: null, status: 'over' };
}

export function tick(game, random = Math.random) {
  if (!game.active || game.status === 'over' || game.status === 'paused') return game;
  const candidate = { ...game.active, y: game.active.y + 1 };
  return fits(game, candidate) ? { ...game, active: candidate } : lockPiece(game, random);
}

export function hardDrop(game, random = Math.random) {
  if (!game.active || game.status === 'over' || game.status === 'paused') return game;
  let active = game.active;
  let distance = 0;
  while (fits(game, { ...active, y: active.y + 1 })) {
    active = { ...active, y: active.y + 1 };
    distance += 1;
  }
  return lockPiece({ ...game, active, score: game.score + distance * 2 }, random);
}

export function softDrop(game, random = Math.random) {
  if (!game.active || game.status === 'over' || game.status === 'paused') return game;
  const candidate = { ...game.active, y: game.active.y + 1 };
  return fits(game, candidate) ? { ...game, active: candidate, score: game.score + 1 } : lockPiece(game, random);
}

export function setStatus(game, status) {
  if (status === 'running' && game.status === 'over') return createGame();
  return { ...game, status };
}
