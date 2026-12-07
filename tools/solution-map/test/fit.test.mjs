import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DESIGN, natural, fit } from '../page/fit.mjs';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≈ ${b}`);

test('a look scales down to fit its box whole, never up', () => {
  const box = { w: 650, h: 406.25 };
  // A design wider and taller than the box: the tighter side sets the scale, centred across.
  const tall = fit({ w: 1340, h: 1050 }, box);
  near(tall.s, 406.25 / 1050);
  near(tall.x, (650 - 1340 * tall.s) / 2);
  near(tall.y, 0);
  assert.ok(1340 * tall.s <= box.w + 1e-9 && 1050 * tall.s <= box.h + 1e-9);
  // A wide, short design: the width sets it, centred down.
  const wide = fit({ w: 1280, h: 300 }, box);
  near(wide.s, 650 / 1280);
  near(wide.y, (406.25 - 300 * wide.s) / 2);
  // A design smaller than its box keeps its own size.
  assert.deepEqual(fit({ w: 400, h: 200 }, box), { s: 1, x: 125, y: 103.125 });
  // At its own size it starts top left, for its box to scroll.
  assert.deepEqual(fit({ w: 1340, h: 1050 }, box, { actual: true }), { s: 1, x: 0, y: 0 });
  // A box not laid out yet never gives a broken scale.
  assert.deepEqual(fit({ w: 1280, h: 800 }, { w: 0, h: 0 }), { s: 1, x: 0, y: 0 });
});

test("a board's own size is the design window, or its content where that is larger", () => {
  assert.deepEqual(DESIGN, { w: 1280, h: 800 });
  // Content as wide as the window and shorter than it: as tall as the content.
  assert.deepEqual(natural({ scrollWidth: 1280, scrollHeight: 800, height: 420.4 }), { w: 1280, h: 421 });
  // Content wider and taller than the window.
  assert.deepEqual(natural({ scrollWidth: 1712, scrollHeight: 2400, height: 2400 }), { w: 1712, h: 2400 });
  // A board that fills the window (its root as tall as the viewport) is the window.
  assert.deepEqual(natural({ scrollWidth: 1280, scrollHeight: 800, height: 800 }), { w: 1280, h: 800 });
  // Never narrower than the design window: a narrow board shows as it would on a desktop.
  assert.deepEqual(natural({ scrollWidth: 375, scrollHeight: 700, height: 700 }), { w: 1280, h: 700 });
  // Measured again at another size: that window is the one compared with.
  assert.deepEqual(natural({ scrollWidth: 1712, scrollHeight: 1500, height: 1320 }, { w: 1712, h: 1500 }), { w: 1712, h: 1320 });
});
