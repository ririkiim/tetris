import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, move, rotate, hardDrop, tick, lockPiece } from './game.js';

test('new game starts with an active piece and a valid board', () => {
  const game = createGame(() => 0);
  assert.equal(game.board.length, 20);
  assert.equal(game.board[0].length, 10);
  assert.ok(game.active);
  assert.equal(game.status, 'ready');
});

test('piece movement stops at the board boundary', () => {
  let game = createGame(() => 0);
  for (let i = 0; i < 10; i += 1) game = move(game, -1);
  assert.equal(game.active.x, 0);
});

test('rotation preserves the four cells and respects occupied cells', () => {
  const game = createGame(() => 0);
  const turned = rotate(game);
  assert.equal(turned.active.cells.length, 4);
  assert.notDeepEqual(turned.active.cells, game.active.cells);
});

test('hard drop locks the piece, advances the queue and scores distance', () => {
  const game = createGame(() => 0);
  const dropped = hardDrop(game);
  assert.equal(dropped.board.flat().filter(Boolean).length, 4);
  assert.ok(dropped.score > 0);
  assert.ok(dropped.active);
});

test('completed rows clear and award score', () => {
  const game = createGame(() => 0);
  const board = game.board.map((row) => [...row]);
  board[19] = Array(10).fill('J');
  board[19][4] = null;
  board[19][5] = null;
  const prepared = { ...game, board, active: { type: 'O', x: 3, y: 18, rotation: 0, cells: [[1, 0], [2, 0], [1, 1], [2, 1]] } };
  const locked = lockPiece(prepared);
  assert.equal(locked.lines, 1);
  assert.ok(locked.score > game.score);
  assert.equal(locked.board[0].every((cell) => cell === null), true);
});

test('rotation is rejected when the rotated piece would overlap a locked cell', () => {
  const game = createGame(() => 0);
  const board = game.board.map((row) => [...row]);
  board[0] = Array(10).fill('J');
  const prepared = { ...game, board, active: { type: 'I', x: 3, y: 0, rotation: 0, cells: [[0, 1], [1, 1], [2, 1], [3, 1]] } };
  const turned = rotate(prepared);
  assert.deepEqual(turned.active.cells, prepared.active.cells);
});

test('level increases for each ten cleared lines', () => {
  const game = createGame(() => 0);
  const advanced = { ...game, lines: 9 };
  const board = advanced.board.map((row) => [...row]);
  board[19] = Array(10).fill('Z');
  board[19][5] = null;
  const prepared = { ...advanced, board, active: { type: 'O', x: 3, y: 18, rotation: 0, cells: [[1, 0], [2, 0], [1, 1], [2, 1]] } };
  assert.equal(lockPiece(prepared).level, 2);
});

test('locking a piece above the board triggers game over', () => {
  const game = createGame(() => 0);
  const board = game.board.map((row) => [...row]);
  board[0][3] = 'I';
  const prepared = { ...game, board, active: { type: 'O', x: 3, y: 0, rotation: 0, cells: [[0, 0], [1, 0], [0, 1], [1, 1]] } };
  const locked = lockPiece(prepared);
  assert.equal(locked.status, 'over');
  assert.equal(locked.active, null);
});

