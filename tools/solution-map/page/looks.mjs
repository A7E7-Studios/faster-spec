// The looks in the browser: each scaled down to show whole in its box, and one opened enlarged over
// the page. Every function takes the DOM it works on, so the tests can hand it a stand-in.
import { DESIGN, natural, fit } from './fit.mjs';
import { viewerBody } from './view.mjs';

/** A board's own size, read from its document (same origin, no script of its own); null when unreadable. */
export function measure(iframe) {
  let el;
  try { el = iframe.contentDocument?.documentElement; } catch { return null; }
  if (!el) return null;
  const view = { w: iframe.offsetWidth || DESIGN.w, h: iframe.offsetHeight || DESIGN.h };
  return natural({ scrollWidth: el.scrollWidth, scrollHeight: el.scrollHeight, height: el.getBoundingClientRect().height }, view);
}

/** Lays a look out at its own size and scales it into `box`; returns the scale and offset used. */
export function place(box, iframe, nat, opts) {
  const r = fit(nat, { w: box.clientWidth, h: box.clientHeight }, opts);
  iframe.style.width = `${nat.w}px`;
  iframe.style.height = `${nat.h}px`;
  iframe.style.transform = `translate(${r.x}px, ${r.y}px) scale(${r.s})`;
  return r;
}

/**
 * Measures a board each time it loads: laid out in the design window first, then once more at its
 * own width when it is wider. `done(nat)` lays it out at the size given.
 */
function onBoardLoad(iframe, done, raf) {
  iframe.addEventListener('load', () => {
    const first = measure(iframe);
    if (!first) return;
    done(first);
    if (first.w > DESIGN.w) raf(() => { const again = measure(iframe); if (again) done(again); });
  });
}

/**
 * Takes the keyboard back when a look's frame takes focus on its own, as an app in it may while it
 * loads: a look is a picture, so the keys stay with the map. The frame is blurred first, which is
 * what returns the keyboard from another origin's frame; then `back()` gets focus. `isLook(frame)`
 * says which frames are looks. Returns a function that stops it.
 */
export function keepFocus(win, doc, isLook, back) {
  const onBlur = () => win.setTimeout(() => {
    const a = doc.activeElement;
    if (a?.tagName !== 'IFRAME' || !isLook(a)) return;
    a.blur();
    back()?.focus({ preventScroll: true });
  }, 0);
  win.addEventListener('blur', onBlur);
  return () => win.removeEventListener('blur', onBlur);
}

/**
 * Fits every look box under `root`: a live page laid out in the design window, a board at its own
 * size once it has loaded, each kept fitted as its box resizes. Returns a function that stops it.
 */
export function fitLooks(root, env = globalThis) {
  const ro = new env.ResizeObserver((entries) => { for (const e of entries) e.target.fitLook?.(); });
  for (const box of root.querySelectorAll('.fit')) {
    const iframe = box.querySelector('iframe');
    let nat = DESIGN;
    box.fitLook = () => place(box, iframe, nat);
    box.fitLook();
    ro.observe(box);
    if (box.dataset.fit === 'board') onBoardLoad(iframe, (n) => { nat = n; box.fitLook(); }, env.requestAnimationFrame.bind(env));
  }
  return () => ro.disconnect();
}

/**
 * Opens a look enlarged in a modal dialog over the page. Focus moves to its Close button and stays
 * in the dialog; Esc, Close or a click outside the look closes it, and focus returns to
 * `returnTo()`, the look's box as the page now draws it. A design fits the window and can show at
 * its own size; a live page fills the window, and opens in a tab of its own to be used.
 * @param {Document} doc
 * @param {{ kind: 'board'|'page', src: string, caption: string }} look
 * @param {() => { focus: Function }|null} returnTo
 */
export function openViewer(doc, look, returnTo, env = globalThis) {
  const dialog = doc.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-labelledby', 'viewer-title');
  dialog.innerHTML = viewerBody(look);
  doc.body.append(dialog);
  const stage = dialog.querySelector('.v-stage');
  const iframe = stage.querySelector('iframe');
  const size = dialog.querySelector('[data-v="size"]');
  const closeBtn = dialog.querySelector('[data-v="close"]');
  const design = look.kind === 'board';
  let nat = DESIGN;
  let actual = false;
  const apply = () => {
    if (!design) return;
    const r = place(stage, iframe, nat, { actual });
    stage.classList.toggle('actual', actual);
    // Its own size is worth a button only when fitting shrinks it.
    size.hidden = !actual && r.s >= 1;
  };
  const ro = new env.ResizeObserver(apply);
  ro.observe(stage);
  if (design) onBoardLoad(iframe, (n) => { nat = n; apply(); }, env.requestAnimationFrame.bind(env));
  // A look is a picture here: no pointer reaches into it, and focus it takes comes back, so Esc
  // always reaches the dialog.
  const unguard = keepFocus(env, doc, (f) => f === iframe, () => closeBtn);
  dialog.addEventListener('click', (e) => {
    const v = e.target.closest?.('[data-v]')?.dataset.v;
    if (v === 'close') return dialog.close();
    if (v === 'size') {
      actual = !actual;
      size.setAttribute('aria-pressed', String(actual));
      size.textContent = actual ? 'Fit to window' : 'Actual size';
      return apply();
    }
    if (e.target === dialog) return dialog.close();
    if (e.target === stage) {
      const r = iframe.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    ro.disconnect();
    unguard();
    dialog.remove();
    returnTo()?.focus();
  });
  dialog.showModal();
  closeBtn.focus();
  apply();
  return dialog;
}
