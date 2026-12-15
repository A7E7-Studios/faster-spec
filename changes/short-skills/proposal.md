---
title: The spec and design skills are short, and a confirmed change runs to its merge
capabilities:
  - agents/researched-approach
  - agents/owner-questions
  - agents/design-system
  - formats/changes
---
# The spec and design skills are short, and a confirmed change runs to its merge

## Why

An agent that carries one change reads about 73 KB of process documents, and the owner still
repeats the same instructions: make it simpler, look it up, reuse the screen that is there. A
reading of about 60 sessions of one project that carries the kit, 12 of which ran spec, design or
triage, found:

- The approach with its fixed parts works: the owner answered each one in a single pass.
- Five technical designs went to the owner for approval, and all five came back unchanged. One of
  them was asked three times in a row, inside status reports.
- Of 11 look decisions the owner reshaped or rejected 6, each time towards the screen that is
  there or a product the owner named.
- A pick with a change was lost, because nothing was committed before the final pick. The next
  agent reported that the feature had no design.
- Looks that waited for the owner stood at the bottom of reports about other work, and the owner
  had to ask what was waiting.

## What changes

- **The spec skill is five steps** and leaves every format to its templates and the gate.
  Path: `.agents/skills/spec/SKILL.md`.
- **The simplest shape is proposed** (spec step 2). Scenario: "An option nobody asked for is left
  out".
- **The approach has a fixed form**, `.agents/skills/spec/templates/approach.md`.
- **One `Waiting for you` block ends every message that leaves something with the owner**, each
  decision in it a question card, `.agents/skills/spec/templates/waiting-for-you.md`; ship (§6.5)
  and triage (step B5) point at it. Scenarios: "A look waits while a fix is reported", "A question
  is asked once", "Nothing is open".
- **The go-ahead carries the change to its merge**: spec goes on to design or ship, and the
  technical design waits for no approval. Scenarios: "What stops a confirmed change", "A request
  for the spec alone stops at the spec". Paths: spec step 5, design's Technical design, ship §1,
  `changes/README.md`.
- **The first direction extends the screen that is there**; a second one only where a named
  reference product does it differently. Scenarios: "A setting joins the settings that are there",
  "One direction is enough". Path: `.agents/skills/design/SKILL.md`.
- **A look is committed as soon as it is drawn**, and each answer of the owner's before the
  redraw. `look.md` has a status line and the owner's answers. Scenarios: "A pick with a change is
  kept before the redraw", "A session that ends leaves its look behind". Paths: design steps 2 and
  4, `.agents/skills/design/templates/look.md`, the review checklist's check 8.
- **The gate fails a look that still waits**, because a committed look is no longer a picked one.
  Scenario: "A look the owner has not picked fails". Path: `tools/gate/lib/checks.mjs`.
- **The accessibility limits move to the look template**, which the web profile now links.

## Review

At a desk: read the two skills and the two new templates, then compare the next few changes of a
project after its sync: how often the owner asks for something simpler, and whether any change
waits for something other than a pick, an owner's decision or the owner's merge.

## Settled questions

- **Q1 Shorter skills**: the spec and design skills at 2 to 3 KB each, with no approval step for
  technical designs, as a pull request for the owner to review. Rejected: none was named.

## Calls for the owner

- **The go-ahead covers the build and the merge**, not only the technical design. Basis: the owner
  answered each hand-over between the skills with a plain yes. The go-ahead's description says what
  it covers, the owner still reviews each feature after it lands, and a protected path stays the
  owner's to merge. Alternative: ask before the build starts; it is one sentence of spec step 5.
- **The gate guards the unpicked look.** Basis: the rule "a committed look is an approved one" was
  the guard, and saving the look early removes it. A `look.md` without a status line passes, so a
  project's existing change folders stay valid. Alternative: only the reviewer checks it.
- **The question rules are a file of their own**, not a step of spec. Basis: spec, design, ship and
  triage all use them. Alternative: in spec's step 3, where the other skills would point into it.
- **This repository's gate holds both skills to 3072 bytes.** Basis: each earlier change to them
  added text. A project's config is not touched. Alternative: no budget; it is two lines of
  `tools/gate/config.json`.
- **The credit to the `grilling` skill** stays in README.md, worded for what is still adapted: facts
  looked up, and a recommended answer with each question. The skill's own copy of the line goes
  with the decision tree it described.

## Out of scope

- **The ship and triage skills' length.** Only what contradicted this change is edited there; the
  review rounds are the subject of the change `rounds-decided-by-the-fix`.
- **An owner's standing preferences.** They belong to a project's `AGENTS.md` and style brief.
