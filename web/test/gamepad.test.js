import assert from 'node:assert/strict';
import { test } from 'node:test';
import { connectedPads, gamepadWord } from '../gamepad.js';

function pad(buttons = [], axes = [0, 0]) {
  return {
    connected: true, mapping: 'standard', axes,
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: buttons.includes(i) })),
  };
}

test('standard buttons match the core input byte', () => {
  for (const [button, bit] of [[12, 1], [13, 2], [14, 4], [15, 8], [2, 16], [0, 32],
    [1, 64], [5, 64], [9, 128]]) {
    assert.equal(gamepadWord([pad([button])]), bit, `button ${button}`);
  }
});

test('stick dead zone, diagonals and simultaneous actions', () => {
  assert.equal(gamepadWord([pad([], [0.35, -0.35])]), 0);
  assert.equal(gamepadWord([pad([2], [-0.36, 0.36])]), 4 | 2 | 16);
  assert.equal(gamepadWord([pad([0], [1, -1])]), 8 | 1 | 32);
});

test('poll once, skip holes and disconnected pads, and use only two standard pads', () => {
  const home = pad([0]);
  const away = pad([2]);
  let calls = 0;
  const source = {
    getGamepads() {
      calls++;
      return [null, { ...pad(), mapping: '' }, home, null, away, pad([9])];
    },
  };
  assert.equal(gamepadWord(connectedPads(source)), 32 | (16 << 8));
  assert.equal(calls, 1);
  home.connected = false;
  assert.equal(gamepadWord(connectedPads(source)), 16 | (128 << 8));
  assert.equal(gamepadWord(connectedPads({ getGamepads: () => [null, away] })), 16);
});

test('missing or blocked Gamepad API gives no input', () => {
  assert.equal(gamepadWord(connectedPads({})), 0);
  const blocked = { getGamepads() { throw new DOMException('Blocked', 'SecurityError'); } };
  assert.equal(gamepadWord(connectedPads(blocked)), 0);
});
