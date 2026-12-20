---
name: design
description: Design a specified change before building — visual directions (when UI/UX changes) and technical design + task breakdown (design.md, tasks.md), approved by the owner in chat.
---

# Design a change

Read `changes/<id>/proposal.md`, `git diff origin/main...HEAD -- specs/`, `tools/gate/config.json` (`design` block: `tokens`, `brief`, and optional `catalogues`, `render`, `profiles`), and `AGENTS.md` (component library, render route, restricted material). No change folder yet? Run **spec** first.
Nothing is committed before the owner's approval in chat. No design PR. Templates live in `templates/`.

## 1. Look (skip if nothing seen or heard changes)
- **Minor/unambiguous UI tweaks** (copy, spacing, obvious reuse of an existing screen/control): record the exact change in `design.md` or `## Looks` (`page:`) and skip mockups.
- **New or ambiguous UI/UX:**
  1. **Now & research:** Render current screens/states (`design.render` or `AGENTS.md` route) and check platform UX guidelines + 2–3 comparable products (3–5 sourced findings).
  2. **Directions:** Draw 2–3 genuinely distinct directions in one self-contained `changes/<id>/looks.html` (inline CSS copying project `:root` tokens by role `var(--…)`, zero network/external loads, never restricted material; one `<section id="<dir>-<screen>-<state>">` per default and differentiating state).
  3. **Critique before showing:** Check each direction against the style brief and core accessibility (contrast ≥4.5:1 text / 3:1 controls in both themes, visible focus & reading order, hit targets ≥24 px / touch min, 200% text scaling, reduced motion, colour never the sole cue, labels). Fix failures; note remaining trade-offs on the page.
  4. **Pick:** Show `changes/<id>/looks.html` in the harness browser with trade-offs and a recommended pick; wait for the owner to pick, mix (draw/critique again), or request another round.
  5. **Record the pick:** Write a self-contained board `specs/<domain>/<capability>/looks/<name>.html` (≤30 KiB, no committed images) with every scenario state `<section id="<screen>-<state>">`. If `design.profiles` is configured, also draw each new component in all applicable profile states and responsive screens at the profile's narrowest width, and critique them. Update `## Looks` (`looks/<name>.html#<id> — <caption>` and `page:`) and record pick, rejected directions, component states, critique, and accessibility in `changes/<id>/look.md` (`templates/look.md`).

## 2. Technical design (skip if trivial)
1. Research non-obvious decisions against official/maintained docs; cite sources in `design.md`.
2. Write `changes/<id>/design.md` (`templates/design.md`): context, decisions/alternatives/sources, code reused, contracts/network/storage/partner-repo impacts, test plan, risks.
3. Write `changes/<id>/tasks.md` (`templates/tasks.md`): group independent tasks for parallel sub-agents (marking dependencies), one task per requirement code path, each naming its proving test, plus unit tests for new logic.
4. Decisions settled by research go in `Decisions`; only true owner decisions (per `spec` §3) are asked using `spec` §4's format (`Q<n+1>`). Fold answers into `design.md`, `proposal.md`, and `specs/`.
5. Summarize decisions, unasked calls, and untested scenarios in a few lines and wait for the owner's approval in chat.

## 3. Commit & Hand over
After owner approval, commit on the change branch (per `AGENTS.md` commit style), push, and hand over to **ship**.
