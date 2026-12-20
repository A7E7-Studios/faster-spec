---
name: triage
description: Turn the owner's post-merge review into spec verdicts (approved or changes-requested), deleted change folders, and follow-up changes — or, with no input, generate the owner's to-review checklist. Not for code or PR review.
---

# Triage the owner's review

**Only the owner's explicit words set `approved` or `changes-requested`**; never infer a verdict. Never include restricted material (`AGENTS.md`) in output, change folders, or PRs. Formats: `specs/README.md`, `changes/README.md`.

## A. No input → To-review checklist
1. `git fetch origin` in this repo (and partner repo per `AGENTS.md`).
2. Run `node tools/overview/overview.mjs --repo <id>=<checkout> [...] --summary --out <scratch>/overview.json`.
3. Present a checklist (in chat or a local HTML file outside the repo — never committed):
   - **Unreviewed:** every `review: unreviewed` feature, grouped by where the owner reviews (`## Review` of the landing change on main; newest landed first). Include title, Summary, Looks, landed commit/date/PR, changed scenarios (`git show <landing> -- specs/`), and untested scenarios.
   - **Changes requested:** every `review: changes-requested` feature with its answering change/PR (or "none yet").
4. Suggest recording one CueReview session per source (desk vs device), one take per feature opening with its name spoken aloud.

## B. With review input (CueReview sessions or notes)
1. **Ingest:** If given CueReview sessions, follow `.agents/skills/triage/cuereview.md` (frames/clips are never copied into the repo). For notes, work directly from the text.
2. **Map & sort:** Map each take/remark to a feature (unmapped → `question`) and classify each item with the owner's words, timestamp (`m:ss`), session id, and feature/scenario:
   - `approved` (matches spec & Looks), `bug` (differs from spec), `gap` (not covered by spec), `question` (unclear or owner asked).
   - Unreached features stay `unreviewed`. If a bug/gap has no explicit verdict, ask in step 4.
3. **Verify build:** Confirm the reviewed build includes every landing commit naming the feature (`git merge-base --is-ancestor <landing> <build>` using `AGENTS.md`/runbook rules, or ask — never guess). Remarks on an older build or a spec changed since become `question`.
4. **Confirm once:** Show the full list (verdicts, bugs, gaps, questions, build, review date) and ask any open questions per `../spec/templates/waiting-for-you.md`. Apply corrections; write nothing before confirmation.
5. **Record & land:** Per repo, on a new branch/worktree from `origin/main`, update only `review:` in decided specs and `git rm -r` change folders whose features are all `approved`. Land via **ship** (PR `## What and why` states review date, build, and each verdict with the owner's quoted words and timestamp).
6. **Follow-ups:** Open a new **spec** change per bug/gap (or related group), pasting the owner's verbatim remarks (words, `m:ss`, session id, feature, bug/gap) into `## Why` and asking only what remains unclear.

Report what was recorded, which change folders were deleted, and what changes were opened; put any open questions in the `Waiting for you` block.
