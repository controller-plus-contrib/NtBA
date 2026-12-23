export const BUTTONS = {
  UP: 1 << 0, DOWN: 1 << 1, LEFT: 1 << 2, RIGHT: 1 << 3,
  PASS: 1 << 4, SHOOT: 1 << 5, SWITCH: 1 << 6, START: 1 << 7,
};

const DEAD_ZONE = 0.35;

// Browser slots can have holes after an unplug. Only standard pads have known button positions.
export function connectedPads(source) {
  let pads;
  try {
    pads = source.getGamepads?.();
  } catch (err) {
    if (err.name === 'SecurityError') return []; // e.g. an iframe without gamepad permission
    throw err;
  }
  return Array.from(pads ?? []).filter(p => p?.connected && p.mapping === 'standard').slice(0, 2);
}

function mask(pad) {
  if (!pad) return 0;
  const [x, y] = pad.axes;
  const down = i => pad.buttons[i]?.pressed;
  let bits = 0;
  if (y < -DEAD_ZONE || down(12)) bits |= BUTTONS.UP;
  if (y > DEAD_ZONE || down(13)) bits |= BUTTONS.DOWN;
  if (x < -DEAD_ZONE || down(14)) bits |= BUTTONS.LEFT;
  if (x > DEAD_ZONE || down(15)) bits |= BUTTONS.RIGHT;
  if (down(0)) bits |= BUTTONS.SHOOT;
  if (down(2)) bits |= BUTTONS.PASS;
  if (down(1) || down(5)) bits |= BUTTONS.SWITCH;
  if (down(9)) bits |= BUTTONS.START;
  return bits;
}

export function gamepadWord(pads) {
  return mask(pads[0]) | (mask(pads[1]) << 8);
}
