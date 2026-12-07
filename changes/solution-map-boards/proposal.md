---
title: Looks fit their boxes and open enlarged, and each page says what serves it
capabilities:
  - overview/solution-map
---
# Looks fit their boxes and open enlarged, and each page says what serves it

## Why

On a feature, each Looks board sat in its box at full size, so the owner scrolled inside the box
both ways and never saw a design whole. And a yellow banner sat on every view of the map: "The live
pages don't open: nothing answers at …. Start the project's dev server, then press Refresh." The
owner could not tell why it was there. It listed every origin of every page line in the project,
whichever feature was open; it told the owner to start "the project's dev server" without saying
which; and one of its origins was a desktop window's own address, which no browser reaches, so no
server the owner could start would ever clear it.

- "what I imagine those should be is that they are scaling everything down so you see everything
  in the small window right away and if you click on it you get it in a full screen version"
  (0:04–0:48), review `2783d1b1-59ef-4a92-9753-30deed3221f7`, `overview/solution-map`.
- "I'm not sure why we have this warning here, so this is something that needs to be checked."
  (0:54), review `2783d1b1-59ef-4a92-9753-30deed3221f7`, `overview/solution-map`.

## What changes

- **A look fits its box.** Each design is laid out at least 1280 wide and as tall as its content,
  measured once it loads, and each live page in a 1280 × 800 window; each is then scaled down to
  show whole in its 16:10 box, never up (A look fits its box). A board's frame keeps
  the map's origin so the page can measure it, and still runs no script: its sandbox and its
  `Content-Security-Policy` allow the same origin and nothing else. `page/fit.mjs`,
  `page/looks.mjs`, `page/view.mjs`, `page/style.css`, `lib/server.mjs`.
- **A look opens enlarged.** Clicking a look, or Enter on it, opens it in a modal `<dialog>` over
  the page: a design fitted to the window, with Actual size when fitting shrank it; a live page at
  the window's size, with Open in a new tab to use it. Focus moves to Close; Esc, Close or a click
  beside it closes it, and focus returns to the look (A look opens enlarged over the page). An app
  in a live page that takes focus as it loads gives it back, in its box and enlarged, so the map's
  keys and Esc keep working (A live page that takes focus gives the keyboard back).
  `page/looks.mjs`, `page/app.mjs`.
- **Each page says why it does not show, in its own place.** The map asks each page's server once
  per origin instead of each page, and keeps what failed: nothing listens on that port, no host
  has that name here, no answer within 2 seconds, or another connection failure. A certificate
  the map's process does not trust counts as an answer, since the browser judges it. A page line names its server in its header,
  and where it does not show, its placeholder says why, which server serves it and how to start
  it, and offers Refresh where starting a server would help. The banner across the map goes (A
  page that does not answer says what serves it). `lib/build.mjs`, `lib/adapt.mjs`,
  `page/view.mjs`.
- **A page no browser can open says where to see it.** A page line whose address is not a web
  address (`app://…`) is never asked and never joined to the `pages` address; it says where to
  see it (A page no browser can open says where to see it). `lib/adapt.mjs`, `page/view.mjs`.
- **`solutionMap.servers`, optional**: `[{ address, name, start }]`, matched by origin, names what
  serves a project's pages and the command that starts it. Without it the placeholders name the
  address and port. `solution-map.mjs`, `lib/adapt.mjs`, the README's Config.
- **The board** `looks/looks.html`: the looks fitted, the placeholders, and a design enlarged.

## Review

At the desk, on the map over a project whose specs have boards and page lines: open a feature with
several boards and see each whole; click one, and Tab to another and press Enter; try Actual size,
Esc and Close, and see focus come back. Open a feature whose page line's server is stopped: its
placeholder names the server and the command; start it and press Refresh. Judge it against
`specs/overview/solution-map/looks/looks.html`.

## Settled questions

None.

## Calls for the owner

- **Fit, never up, from a 1280-wide window.** A look scales down to show whole and never above its
  own size; a design is laid out at least as wide as a desktop window and as tall as its content,
  a live page in a 1280 × 800 window. Basis: Figma's
  prototype embed, whose `scaling=scale-down` fits a frame without enlarging it
  (https://developers.figma.com/docs/embeds/embed-figma-prototype/,
  https://help.figma.com/hc/en-us/articles/360040318013-Present-designs-and-prototypes).
  Alternative: fill the box's width and scroll its height; a tall board would again need a scroll
  to be seen whole.
- **The enlarged look is a modal dialog.** The native `<dialog>` with `showModal()`: the page
  behind is inert, Esc closes it, focus moves in and returns to the look on close. Basis: the
  WAI-ARIA modal dialog pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and
  MDN's `<dialog>` (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog).
  Alternative: a lightbox drawn without `<dialog>`; it would need its own focus trap.
- **A live page is a picture, enlarged too, with a new tab to use it.** A frame takes no pointer,
  and a page that grabs focus as it loads (as a component catalogue's does) is given back, else
  Esc and the map's keys stop working. Using the page is one click away in its own tab. Basis:
  Storybook's composition embeds and its focus-on-load issue
  (https://storybook.js.org/docs/sharing/storybook-composition,
  https://github.com/storybookjs/storybook/issues/21509). Alternative: an interactive enlarged
  page; Esc would then reach the app, not the dialog, until the owner clicked out.
- **A board's frame keeps the map's origin, with no script.** Measuring a board needs its
  document; `allow-same-origin` without `allow-scripts` lets the map read it and lets the board
  run nothing. Basis: MDN on the iframe `sandbox`
  (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe). Alternative: a
  fixed 16:10 frame unmeasured; a tall board would be cut off.
- **No banner for pages; each says why in its own place.** A failure is said next to what failed,
  and a banner across every view is kept for what concerns the whole map, such as a `pages`
  address that is no web address. Basis: NN/g's error-message guidelines
  (https://www.nngroup.com/articles/error-message-guidelines/) and GOV.UK's notification banner,
  used sparingly because people miss them
  (https://design-system.service.gov.uk/components/notification-banner/). Alternative: keep one
  banner, limited to the open feature; it would repeat what the placeholder below says.
- **Which address is asked.** An address with a scheme other than `http` or `https` is an
  application's own and is never asked. A name no host has here (`ENOTFOUND`) says so rather than
  "start the server": a desktop window's web origin, such as Tauri's `http://tauri.localhost` on
  Windows, resolves only inside that window (https://v2.tauri.app/reference/config/, RFC 6761
  §6.3, https://www.rfc-editor.org/rfc/rfc6761#section-6.3). Alternative: a list of addresses the
  map skips; it would need upkeep per framework.
- **`solutionMap.servers` is optional and new.** The command to start a server is the project's
  to name; without it a placeholder still says the address and the port. Projects add it on their
  next sync if they want the names. Alternative: guess the command from `package.json`; it would
  be wrong for any project with more than one server.

## Out of scope

- A project's own `solutionMap.servers` entries and page lines: each project adds them on its next
  sync.
- Starting a server from the map: the map writes nothing and starts nothing but CueReview.
