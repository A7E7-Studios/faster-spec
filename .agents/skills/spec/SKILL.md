---
name: spec
description: Turn a request into settled requirements - facts and research first, then one short approach in the simplest shape for the owner to confirm, then the proposal and the living-spec edits on the change's own branch. Use when the owner asks for a feature, a fix, or a change to how something behaves, looks or sounds, and when triage hands over feedback. Not for a refactor, a tooling-only or a docs-only change, which goes straight to ship.
---

# Spec a change

Find the answers yourself, propose the simplest shape that does the job, and ask the owner only
what is the owner's to decide. The templates and `specs/README.md`, `changes/README.md` hold the
formats; the gate checks them.

1. **Look it up**, after `git fetch origin`.
   - What is there: AGENTS.md, the specs (`node tools/overview/overview.mjs --repo <id>=.
     --summary`), the code with every path each outcome reaches, the changes in flight (`changes/`
     on main, branches, pull requests), and the other repository AGENTS.md names.
   - What that leaves open: how the product it replaces, two or three comparable products and the
     platform's or the field's standard do it, each finding with its source.

   A one-line fix whose outcome is plain goes straight to step 4.
2. **Decide.** Extend what exists before adding anything new, and add no option, mode, setting or
   guard the request does not need. A decision is the owner's only when the research does not
   settle it, its other answer changes what is built, it is costly to change later, and it is
   about scope, money, data that leaves the device, something that cannot be undone, or the
   product's direction. How it is built is design's; take every other one yourself and list it
   with its basis.
3. **Bring one approach**, in chat, as `templates/approach.md` lays it out. A comment revises it:
   look up what it names and show what changed. Never ask again what was answered, and write
   nothing before the owner confirms.
4. **Write**, in a new worktree on a branch `<id>` from `origin/main` (a change from triage keeps
   its id): `changes/<id>/proposal.md` and the spec edits, from the templates. Every observable
   outcome is a scenario that names its test; one no automation reaches stays untested. Commit and
   push; no pull request yet.
5. **Go on.** The go-ahead covers the spec and the design: run **design** when something seen or
   heard changes or how to build it needs deciding. Then, unless the owner already asked for ship,
   ask whether to build it: a go-ahead like the approach's, naming the proposal, the look and the
   technical design by path. It carries the change through **ship** to its merge. Stop at the spec
   when the owner asked for the spec alone.
