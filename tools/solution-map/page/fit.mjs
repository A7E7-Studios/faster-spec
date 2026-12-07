// How a look is scaled to its box: pure arithmetic over sizes, shared by the page and its tests.

/** The window a look is laid out in before it is measured: a desktop window, 16:10. */
export const DESIGN = Object.freeze({ w: 1280, h: 800 });

/**
 * A board's own size, from what its document measures laid out in the design window: at least the
 * design width, wider when its content is; as tall as its content, or the window when it fills it.
 * @param {{ scrollWidth: number, scrollHeight: number, height: number }} m the root element's
 *   scroll size and its box height
 * @param {{ w: number, h: number }} [view] the window it was laid out in
 */
export function natural(m, view = DESIGN) {
  const w = Math.max(view.w, Math.ceil(m.scrollWidth || 0));
  const h = Math.ceil(m.scrollHeight > view.h ? m.scrollHeight : m.height || view.h);
  return { w, h: Math.max(1, h) };
}

/**
 * The scale and offset that show a `nat`-sized look whole in a `box`, centred, never enlarged past
 * its own size; `actual` shows it at its own size from the top left, for the box to scroll.
 */
export function fit(nat, box, { actual = false } = {}) {
  const s = actual ? 1 : Math.min(box.w / nat.w, box.h / nat.h, 1);
  if (!(s > 0)) return { s: 1, x: 0, y: 0 };
  return { s, x: Math.max(0, (box.w - nat.w * s) / 2), y: Math.max(0, (box.h - nat.h * s) / 2) };
}
