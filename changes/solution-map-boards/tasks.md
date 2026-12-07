# Tasks: Looks fit their boxes and open enlarged, and each page says what serves it

Each task is one line and names the test that proves it: `test:` a test path with its selector, or
a command. A task is ticked when its test passes. What no automation reaches has no task of its
own; the pull request names it under `## Not verified`. The tool has one README, so its README
task (4.1) closes every group.

## 1. Fitting a look to its box

- [x] 1.1 The size a look is laid out at and the scale that fits it, never up (`page/fit.mjs`); test: tools/solution-map/test/fit.test.mjs::a look scales down to fit its box whole, never up
- [x] 1.2 A board measured from its document: at least 1280 wide, as tall as its content; test: tools/solution-map/test/fit.test.mjs::a board is at least the design window wide, and as tall as its content
- [x] 1.3 Each box fitted on load and on resize, its observer stopped on render (`page/looks.mjs`); test: tools/solution-map/test/looks.test.mjs::each look in its box is laid out at its own size and scaled to fit
- [x] 1.4 The box, its inert frame and its Enlarge button (`page/view.mjs`, `page/style.css`); test: tools/solution-map/test/view.test.mjs::a design and a live page show whole in their boxes, and open enlarged
- [x] 1.5 A board's frame keeps the map's origin and runs no script, its sandbox and CSP alike (`lib/server.mjs`); test: tools/solution-map/test/server.test.mjs::a board section is served from the board by its id

## 2. The enlarged look (after 1)

- [x] 2.1 The modal dialog: focus to Close, Esc, Close and a click beside it close, focus back to the look; test: tools/solution-map/test/looks.test.mjs::a look opens enlarged over the page, and Esc or Close gives focus back to it
- [x] 2.2 A design fitted to the window, Actual size when fitting shrank it; a live page with Open in a new tab; test: tools/solution-map/test/looks.test.mjs::an enlarged design fits the window and shows at its own size on request
- [x] 2.3 Focus an app in a frame takes as it loads comes back, unscrolled (`keepFocus`, `page/app.mjs`); test: tools/solution-map/test/looks.test.mjs::a live page in its box that takes focus gives the keyboard back to the map

## 3. What serves a page

- [x] 3.1 One probe per origin, and why it failed: no server, no host, no answer, a failed connection; an untrusted certificate counts as an answer (`lib/build.mjs`); test: tools/solution-map/test/server.test.mjs::each page's server is asked once, and what it answered says why
- [x] 3.2 `solutionMap.servers` matched by origin, an entry without an absolute address or a name skipped (`lib/adapt.mjs`); test: tools/solution-map/test/server.test.mjs::each page's server is asked once, and what it answered says why
- [x] 3.3 Each page's placeholder says why, names its server and offers Refresh; the pages banner goes (`page/view.mjs`); test: tools/solution-map/test/view.test.mjs::a page that does not answer becomes a placeholder naming its server, on its feature only
- [x] 3.4 An address that is not a web address is never asked or joined, and says where to see it; test: tools/solution-map/test/view.test.mjs::a page no browser can open says where to see it

## 4. Docs and looks

- [x] 4.1 `tools/solution-map/README.md`, and `servers?` in the gate README's config table (a protected path the owner merges); test: node tools/gate/gate.mjs --local
- [x] 4.2 The board `specs/overview/solution-map/looks/looks.html`, sections `looks-fit` and `look-open`, self-contained and under 30720 bytes; test: node tools/gate/gate.mjs --local
