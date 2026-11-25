import { COLS, ROWS, PIECE_TYPES } from './game.js';

const COLORS = {
  I: '#5bdcf5', O: '#ffd166', T: '#b18cff', S: '#72e3a1',
  Z: '#ff718b', J: '#7195ff', L: '#ffad66',
};

function drawCell(ctx, x, y, size, color, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  ctx.fillStyle = 'rgba(255,255,255,.23)';
  ctx.fillRect(x * size + 3, y * size + 3, size - 6, Math.max(2, size * 0.09));
  ctx.fillStyle = 'rgba(0,0,0,.13)';
  ctx.fillRect(x * size + 3, y * size + size - 5, size - 6, 2);
  ctx.globalAlpha = 1;
}

export function renderBoard(canvas, game) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width / COLS;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#101522';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(255,255,255,.045)';
  ctx.lineWidth = 1;
  for (let x = 1; x < COLS; x += 1) { ctx.beginPath(); ctx.moveTo(x * size, 0); ctx.lineTo(x * size, canvas.height); ctx.stroke(); }
  for (let y = 1; y < ROWS; y += 1) { ctx.beginPath(); ctx.moveTo(0, y * size); ctx.lineTo(canvas.width, y * size); ctx.stroke(); }
  game.board.forEach((row, y) => row.forEach((type, x) => { if (type) drawCell(ctx, x, y, size, COLORS[type]); }));
  if (!game.active) return;
  let ghostY = game.active.y;
  while (game.active.cells.every(([dx, dy]) => ghostY + dy + 1 < ROWS && game.board[ghostY + dy + 1][game.active.x + dx] === null)) ghostY += 1;
  game.active.cells.forEach(([dx, dy]) => drawCell(ctx, game.active.x + dx, ghostY + dy, size, COLORS[game.active.type], 0.24));
  game.active.cells.forEach(([dx, dy]) => {
    const y = game.active.y + dy;
    if (y >= 0) drawCell(ctx, game.active.x + dx, y, size, COLORS[game.active.type]);
  });
}

export function renderPreview(canvas, type) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#101522';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!type || !PIECE_TYPES.includes(type)) return;
  const shapes = {
    I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]],
    T: [[1, 0], [0, 1], [1, 1], [2, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]],
    Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]],
    L: [[2, 0], [0, 1], [1, 1], [2, 1]],
  };
  const cells = shapes[type];
  const size = 22;
  const width = Math.max(...cells.map(([x]) => x)) + 1;
  const height = Math.max(...cells.map(([, y]) => y)) + 1;
  const offsetX = (canvas.width - width * size) / 2;
  const offsetY = (canvas.height - height * size) / 2;
  cells.forEach(([x, y]) => drawCell(ctx, (offsetX / size) + x, (offsetY / size) + y, size, COLORS[type]));
}

export function renderGame(game, elements) {
  renderBoard(elements.board, game);
  renderPreview(elements.preview, game.next);
  elements.score.textContent = game.score.toLocaleString('ko-KR');
  elements.lines.textContent = String(game.lines).padStart(2, '0');
  elements.level.textContent = String(game.level).padStart(2, '0');
  const labels = { ready: '준비 완료', running: '플레이 중', paused: '일시정지', over: '게임 오버' };
  elements.status.textContent = labels[game.status];
  elements.status.dataset.state = game.status;
  elements.overlay.hidden = game.status === 'running';
  if (game.status === 'ready') {
    elements.overlayTitle.textContent = '준비되셨나요?';
    elements.overlayText.textContent = '시작 버튼을 누르고 블록을 쌓아보세요.';
    elements.startButton.textContent = '게임 시작';
  } else if (game.status === 'paused') {
    elements.overlayTitle.textContent = '잠시 쉬어가기';
    elements.overlayText.textContent = '준비되면 다시 이어서 플레이하세요.';
    elements.startButton.textContent = '계속하기';
  } else if (game.status === 'over') {
    elements.overlayTitle.textContent = '게임 오버';
    elements.overlayText.textContent = `최종 점수 ${game.score.toLocaleString('ko-KR')}점 · ${game.lines}줄 제거`;
    elements.startButton.textContent = '다시 시작';
  }
}
