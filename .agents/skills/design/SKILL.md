---
name: design
description: Design a specified change before it is built - its look on one page for the owner to pick, the existing screen extended first, then the technical design and the tasks, and the owner's go-ahead to build. Use after spec, or when asked for a look, a mockup, visual directions or a technical design for a change.
---

# Design a change

The look first, only when something seen or heard changes; then the technical design. Read the
change on its branch, AGENTS.md, and the `design` block of `tools/gate/config.json`: `tokens`,
`brief`, and where named `catalogues`, `render` and `profiles`. No change folder yet: run **spec**.

## Look

1. **Draw** `changes/<id>/looks.html`, on the tokens (`var(--…)`, never a raw value) and the
   catalogues' components:
   - **Now**: each screen and state the change touches, as it is today.
   - **First direction**: that screen extended with the components it already uses.
   - **Second direction**: only where a named reference product does it differently in kind.

   Check each against the brief and the accessibility list of `templates/look.md`, and fix what
   fails. Beside each: its trade-offs and your recommended pick. A sound is described in words.
2. **Save** it as soon as it is drawn: `looks.html` with `look.md` from its template, its status
   `waiting for the owner`, committed and pushed.
3. **Show** it in the harness's built-in browser, give its path, and ask for the pick as
   `../spec/templates/waiting-for-you.md` says. Nothing seen or heard is built before the pick; the
   technical design goes on.
4. **Keep the answer**: write the owner's words into `look.md` and commit before anything else. A
   mix or a comment is redrawn and shown again; one that changes behaviour changes the spec too.
   The pick becomes the board beside the spec with its `## Looks` lines, and `look.md` says
   `picked`.

## Technical design

1. `design.md` from its template, when how to build it needs deciding: the simplest way that
   reuses what is there, each decision settled by the platform's or the library's own
   documentation. `tasks.md` when the work takes more than one step.
2. A decision that is the owner's by spec's step 2 is asked, and its answer goes into the
   proposal's Settled questions and, where it changes a requirement, the spec. Every other one is
   yours, in the Decisions table.
3. Commit, push and ask whether to build it, as spec's step 5 says; on the go-ahead, run **ship**.
   The technical design itself waits for no approval.
