// The looks in the browser, driven through a small stand-in for the DOM: the parts of a document,
// a dialog, a frame and a resize observer that page/looks.mjs uses, and nothing more.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitLooks, openViewer, keepFocus } from '../page/looks.mjs';

class El {
  constructor(doc, tag, props = {}) {
    Object.assign(this, { doc, tagName: tag, style: {}, dataset: {}, attrs: {}, on: {}, kids: {}, parent: null, hidden: false, textContent: '' }, props);
    const set = new Set();
    this.classList = { toggle: (c, yes) => (yes ? set.add(c) : set.delete(c)), contains: (c) => set.has(c) };
  }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  addEventListener(t, f) { (this.on[t] ||= []).push(f); }
  fire(t, e = {}) { for (const f of this.on[t] || []) f({ type: t, target: this, ...e }); }
  querySelector(sel) { return this.kids[sel] ?? null; }
  querySelectorAll(sel) { return this.kids[sel] ?? []; }
  closest(sel) { return sel === '[data-v]' && this.dataset.v ? this : null; }
  focus(opts) { this.doc.activeElement = this; this.doc.focusedWith = opts; }
  blur() { if (this.doc.activeElement === this) this.doc.activeElement = null; }
  get offsetWidth() { return parseFloat(this.style.width) || 0; }
  get offsetHeight() { return parseFloat(this.style.height) || 0; }
}

/** A frame whose document's content is `size`; it scrolls as a browser's does: never less than the frame. */
function frame(doc, size) {
  const f = new El(doc, 'IFRAME');
  f.contentDocument = { documentElement: {
    get scrollWidth() { return Math.max(size.w, f.offsetWidth); },
    get scrollHeight() { return Math.max(size.h, f.offsetHeight); },
    getBoundingClientRect: () => ({ height: size.h }),
  } };
  f.getBoundingClientRect = () => ({ left: 100, right: 500, top: 100, bottom: 400 });
  return f;
}

function fakeDocument(boardSize = { w: 1280, h: 600 }) {
  const doc = { activeElement: null, observers: [] };
  doc.body = { kids: [], append(el) { this.kids.push(el); el.parent = this; } };
  doc.createElement = (tag) => {
    const d = new El(doc, tag, { open: false, modal: false });
    Object.defineProperty(d, 'innerHTML', {
      set(html) {
        d.html = html;
        const stage = new El(doc, 'div', { clientWidth: 1600, clientHeight: 900 });
        stage.kids.iframe = frame(doc, boardSize);
        d.kids['.v-stage'] = stage;
        d.kids['[data-v="close"]'] = new El(doc, 'button', { dataset: { v: 'close' } });
        if (html.includes('data-v="size"')) d.kids['[data-v="size"]'] = new El(doc, 'button', { dataset: { v: 'size' }, hidden: true });
      },
    });
    d.showModal = () => { d.open = true; d.modal = true; };
    d.close = () => { if (!d.open) return; d.open = false; d.fire('close'); };
    d.remove = () => { doc.body.kids = doc.body.kids.filter((k) => k !== d); };
    return d;
  };
  const env = {
    ResizeObserver: class { constructor(cb) { this.cb = cb; this.on = true; doc.observers.push(this); } observe() {} disconnect() { this.on = false; } },
    requestAnimationFrame: (f) => f(),
    setTimeout: (f) => f(),
    blurs: new Set(),
    addEventListener(t, f) { if (t === 'blur') this.blurs.add(f); },
    removeEventListener(t, f) { if (t === 'blur') this.blurs.delete(f); },
    /** An app in a frame takes focus as it loads: the window blurs, the frame is the active element. */
    steal(f) { doc.activeElement = f; for (const g of [...this.blurs]) g(); },
  };
  return { doc, env };
}

const BOARD = { kind: 'board', src: '/board/app/specs/editing/offline-edits/looks/offline-banner.html?section=banner', caption: 'The banner after five seconds offline' };

test('a look opens enlarged over the page, and Esc or Close gives focus back to it', () => {
  const { doc, env } = fakeDocument();
  const opener = new El(doc, 'button');
  const ways = {
    'Esc, which closes a modal dialog': (d) => d.close(),
    'the Close button': (d) => d.fire('click', { target: d.querySelector('[data-v="close"]') }),
    'a click on the backdrop': (d) => d.fire('click', { target: d }),
    'a click beside the design': (d) => d.fire('click', { target: d.querySelector('.v-stage'), clientX: 40, clientY: 40 }),
  };
  for (const [way, close] of Object.entries(ways)) {
    opener.focus();
    const d = openViewer(doc, BOARD, () => opener, env);
    assert.ok(doc.body.kids.includes(d) && d.open && d.modal, `${way}: open as a modal dialog`);
    assert.equal(d.getAttribute('aria-labelledby'), 'viewer-title');
    assert.match(d.html, /<h2 class="v-title" id="viewer-title">The banner after five seconds offline<\/h2>/);
    assert.match(d.html, /<iframe class="frame" sandbox="allow-same-origin" src="\/board\/app\/specs\/editing\/offline-edits\/looks\/offline-banner\.html\?section=banner"/);
    assert.equal(doc.activeElement, d.querySelector('[data-v="close"]'), `${way}: focus moves into it`);
    close(d);
    assert.ok(!d.open && !doc.body.kids.includes(d), `${way}: it closes`);
    assert.equal(doc.activeElement, opener, `${way}: focus returns to the look`);
    assert.ok(doc.observers.at(-1).on === false);
  }
  // A click on the design itself leaves it open.
  const d = openViewer(doc, BOARD, () => opener, env);
  d.fire('click', { target: d.querySelector('.v-stage'), clientX: 200, clientY: 200 });
  assert.ok(d.open);
  d.close();
  // The app in a live page takes focus as it loads: it comes back to Close, so Esc still reaches the dialog.
  const live = openViewer(doc, { kind: 'page', src: 'http://localhost:5173/', caption: 'A page' }, () => opener, env);
  env.steal(live.querySelector('.v-stage').querySelector('iframe'));
  assert.equal(doc.activeElement, live.querySelector('[data-v="close"]'));
  // Another frame, or the window losing focus to another program, is left alone.
  const other = new El(doc, 'IFRAME');
  env.steal(other);
  assert.equal(doc.activeElement, other);
  live.close();
  assert.equal(doc.activeElement, opener);
  assert.equal(env.blurs.size, 0, 'closed, it stops watching');
  // The look redrawn while it was open: focus goes to the box the page shows now, if any.
  const gone = openViewer(doc, BOARD, () => null, env);
  assert.doesNotThrow(() => gone.close());
});

test('an enlarged design fits the window and shows at its own size on request', () => {
  const { doc, env } = fakeDocument({ w: 1700, h: 2000 });
  const d = openViewer(doc, BOARD, () => null, env);
  const iframe = d.querySelector('.v-stage').querySelector('iframe');
  const size = d.querySelector('[data-v="size"]');
  iframe.fire('load');
  // Measured at its own width, then fitted into the 1600 × 900 stage.
  assert.equal(iframe.style.width, '1700px');
  assert.equal(iframe.style.height, '2000px');
  assert.match(iframe.style.transform, /scale\(0\.45\)$/);
  assert.equal(size.hidden, false, 'fitting shrinks it, so its own size is offered');
  d.fire('click', { target: size });
  assert.equal(iframe.style.transform, 'translate(0px, 0px) scale(1)');
  assert.equal(size.getAttribute('aria-pressed'), 'true');
  assert.equal(size.textContent, 'Fit to window');
  assert.ok(d.querySelector('.v-stage').classList.contains('actual'));
  d.fire('click', { target: size });
  assert.match(iframe.style.transform, /scale\(0\.45\)$/);
  // A design that fits at its own size offers nothing more.
  const small = fakeDocument({ w: 1280, h: 500 });
  const s = openViewer(small.doc, BOARD, () => null, small.env);
  s.querySelector('.v-stage').querySelector('iframe').fire('load');
  assert.equal(s.querySelector('[data-v="size"]').hidden, true);
  // A live page fills the window: nothing is measured or scaled, no size button, and a tab of its own to use it in.
  const live = fakeDocument();
  const p = openViewer(live.doc, { kind: 'page', src: 'http://localhost:5173/notes/demo', caption: 'A note' }, () => null, live.env);
  assert.match(p.html, /<a class="s-btn" href="http:\/\/localhost:5173\/notes\/demo" target="_blank" rel="noopener">Open in a new tab ↗<\/a>/);
  assert.match(p.html, /<div class="v-stage live"><iframe class="frame" sandbox="allow-scripts allow-forms allow-same-origin" src="http:\/\/localhost:5173\/notes\/demo" title="A note" tabindex="-1">/);
  assert.equal(p.querySelector('[data-v="size"]'), null);
  assert.equal(p.querySelector('.v-stage').querySelector('iframe').style.transform, undefined);
});

test('each look in its box is laid out at its own size and scaled to fit', () => {
  const { doc, env } = fakeDocument();
  const box = (kind, size) => {
    const b = new El(doc, 'div', { clientWidth: 640, clientHeight: 400, dataset: { fit: kind } });
    b.kids.iframe = frame(doc, size);
    return b;
  };
  const page = box('page', { w: 0, h: 0 });
  const board = box('board', { w: 1600, h: 2000 });
  const root = new El(doc, 'main', { kids: { '.fit': [page, board] } });
  const stop = fitLooks(root, env);
  // A live page, and a board before it loads: the design window, 1280 × 800, scaled to the box.
  for (const b of [page, board]) assert.deepEqual(b.kids.iframe.style, { width: '1280px', height: '800px', transform: 'translate(0px, 0px) scale(0.5)' });
  board.kids.iframe.fire('load');
  assert.deepEqual(board.kids.iframe.style, { width: '1600px', height: '2000px', transform: 'translate(160px, 0px) scale(0.2)' });
  // The box resizes: the look is fitted again.
  Object.assign(page, { clientWidth: 320, clientHeight: 200 });
  doc.observers[0].cb([{ target: page }]);
  assert.equal(page.kids.iframe.style.transform, 'translate(0px, 0px) scale(0.25)');
  stop();
  assert.equal(doc.observers[0].on, false);
});

test('a live page in its box that takes focus gives the keyboard back to the map', () => {
  const { doc, env } = fakeDocument();
  const box = new El(doc, 'div', { tagName: 'DIV' });
  const look = new El(doc, 'IFRAME', { closest: (sel) => (sel === '.fit' ? box : null) });
  const search = new El(doc, 'input');
  search.focus();
  const stop = keepFocus(env, doc, (f) => !!f.closest('.fit'), () => search);
  env.steal(look);
  assert.equal(doc.activeElement, search);
  assert.deepEqual(doc.focusedWith, { preventScroll: true }, 'the map does not scroll to it');
  // Nothing to return to: the frame lets go all the same.
  const bare = keepFocus(env, doc, (f) => !!f.closest('.fit'), () => null);
  stop();
  env.steal(look);
  assert.equal(doc.activeElement, null);
  bare();
  assert.equal(env.blurs.size, 0);
});
