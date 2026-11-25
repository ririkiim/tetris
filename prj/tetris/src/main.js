import { createGame, move, rotate, tick, hardDrop, softDrop, setStatus } from './game.js';
import { renderGame } from './renderer.js';
import './style.css';

const elements = {
  board: document.querySelector('#board'), preview: document.querySelector('#preview'),
  score: document.querySelector('#score'), lines: document.querySelector('#lines'),
  level: document.querySelector('#level'), status: document.querySelector('#game-status'),
  overlay: document.querySelector('#game-overlay'), overlayTitle: document.querySelector('#overlay-title'),
  overlayText: document.querySelector('#overlay-text'), startButton: document.querySelector('#start-button'),
};
let game = createGame();
let lastTime = 0;
let accumulator = 0;
let heldDown = false;

function publish() { renderGame(game, elements); }
function update(next) { game = next; publish(); }
function begin() {
  if (game.status === 'over') game = createGame();
  update(setStatus(game, 'running'));
  elements.board.focus({ preventScroll: true });
}
function togglePause() {
  if (game.status === 'running') update(setStatus(game, 'paused'));
  else if (game.status === 'paused') update(setStatus(game, 'running'));
}
function action(name) {
  if (game.status === 'ready') begin();
  if (game.status !== 'running') return;
  if (name === 'left') update(move(game, -1));
  if (name === 'right') update(move(game, 1));
  if (name === 'rotate') update(rotate(game));
  if (name === 'down') update(softDrop(game));
  if (name === 'drop') update(hardDrop(game));
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  if (key === 'p') { togglePause(); return; }
  if (game.status === 'ready' && ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'x'].includes(key)) begin();
  if (game.status !== 'running') return;
  if (key === 'arrowleft') update(move(game, -1));
  else if (key === 'arrowright') update(move(game, 1));
  else if (key === 'arrowup' || key === 'x') update(rotate(game));
  else if (key === 'arrowdown') { heldDown = true; update(softDrop(game)); }
  else if (key === ' ') update(hardDrop(game));
});
window.addEventListener('keyup', (event) => { if (event.key === 'ArrowDown') heldDown = false; });
window.addEventListener('blur', () => { heldDown = false; });
elements.startButton.addEventListener('click', begin);
document.querySelector('#pause-button').addEventListener('click', togglePause);
document.querySelectorAll('[data-action]').forEach((button) => {
  button.addEventListener('pointerdown', (event) => { event.preventDefault(); action(button.dataset.action); });
  button.addEventListener('contextmenu', (event) => event.preventDefault());
});
function loop(time) {
  if (!lastTime) lastTime = time;
  const delta = Math.min(time - lastTime, 100);
  lastTime = time;
  if (game.status === 'running') {
    accumulator += delta;
    const interval = Math.max(90, 800 - (game.level - 1) * 60);
    while (accumulator >= (heldDown ? 45 : interval)) {
      update(tick(game));
      accumulator -= heldDown ? 45 : interval;
      if (game.status !== 'running') break;
    }
  } else accumulator = 0;
  requestAnimationFrame(loop);
}
publish();
requestAnimationFrame(loop);
