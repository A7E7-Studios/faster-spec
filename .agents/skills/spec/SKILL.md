---
name: spec
description: Turn a feature, behaviour change, or bug into settled requirements — look up facts, research how the product, comparable products, and standards settle open choices, present one concise approach with only true owner decisions as numbered questions, then write changes/<id>/proposal.md and living-spec edits on a branch in its own worktree. Skip for refactors, tooling-only, or docs-only changes (go straight to ship).
---

# Spec a change

Facts and research are yours to find; the owner decides what only the owner can and confirms the approach. Formats: `specs/README.md`, `changes/README.md`.

## 1. Facts first
1. `git fetch origin`, then inspect `specs/domains.json`, `specs/systems.json`, nearby specs (or `node tools/overview/overview.mjs --repo <id>=. --summary`), parallel work (`git ls-tree -d --name-only origin/main changes/`, `git ls-remote --heads origin`, `gh pr list`), touched code, partner repo (`AGENTS.md`), and `AGENTS.md` rules. Reuse an existing capability before creating a new kebab-case one.
2. Trace **every code path** each outcome reaches (all callers and entry points); list them per change under `## What changes` in `proposal.md`.
3. Classify the request (per `changes/README.md`):
   - **No behaviour change** (refactor, tooling-only, docs-only): hand off to **ship** and stop.
   - **Obvious 1-line fix**: skip research and confirmation; go straight to §5.
   - **Everything else**: continue to §2.

Use sub-agents for slow lookups. Never ask the owner for a fact you can look up.

## 2. Research
Map open decisions as a dependency tree. For each open decision, research (in parallel via sub-agents where useful) how it is settled by:
- this product (and any reference `AGENTS.md` names),
- 2–3 comparable products, and
- platform guidelines, field norms, or library docs.

Keep each finding to one line with its source (repo path or title + URL). Size effort to the change.

## 3. Decide
Sort every decision:
- **Settled by facts, standards, or existing product behaviour** → decide it (log under `Calls for the owner` with its basis).
- **Cheap to change later** (edge case, default, wording, ordering) → pick the simplest research-backed option (log under `Calls for the owner` with its basis).
- **Implementation detail** (library, data structure, test shape) → leave to **design**'s `Decisions` table.
- **True owner decision** (unsettled by research, changes what is built, costly to change later: scope/order, monetary cost, data leaving the device, irreversible stored data, or fundamentally distinct product directions) → ask in §4. Rarely more than 4 per change.

Ensure coverage of: observable outcomes & edge cases (empty, first use, repeated, offline, concurrency), automated test strategy (explicitly note untestable scenarios), where the owner reviews (from `AGENTS.md`, ask only if unspecified/novel), whether UI/audio changes, cross-repo contracts/migrations, and out-of-scope items.

## 4. The approach
Present one concise approach in chat:
- **What gets built:** plain-language requirements, one line per observable outcome.
- **Decided:** `Decision | Chosen | Basis` table (most debatable calls first).
- **Out of scope.**
- **Open:** only true owner decisions, each with options and the research-backed recommendation first.

Ask open questions through the harness's question tool (or clean nested bullets if none), numbered continuously (`Q1`, `Q2`, …) with the recommended option first (`(Recommended)`), plus an unnumbered `Approach` confirmation (`Go ahead (Recommended)` / `Change something`). Put dependent questions in a later round; keep operational requests (installs, downloads) unnumbered. If the owner comments or names another product/practice, research it, revise the approach, and confirm. Write nothing before confirmation.

## 5. Write
1. Create a worktree and branch `<id>` from `origin/main` per `AGENTS.md` (kebab-case id free on main and origin; keep triage's id if handed over).
2. Write `changes/<id>/proposal.md` (`templates/proposal.md`): include `## What changes` (naming every code path), `## Review`, `## Settled questions`, `## Calls for the owner` (with basis), and triage remarks verbatim in `## Why` if applicable.
3. Edit or create `specs/<domain>/<capability>/spec.md` (`templates/spec.md`, strictly matching `specs/README.md`):
   - Present tense only; no history, dates, or PR/issue numbers.
   - Requirements: `"When …, the <app|site|service> SHALL …, because …"`.
   - One scenario per observable outcome with `PROOF` `test: <path>::<selector>` (existing or planned; omit if untestable — never human checks or `pass`/`fail`).
   - Set `review: unreviewed` on every named spec. For deleted capabilities, `git rm -r` and list under `removes:`.
4. Mirror under the same `<id>` in a partner repo if it carries `specs/` (otherwise `design.md` names its PR).
5. Commit (per `AGENTS.md` commit style) and push. Open no PR (gate path checks are expected to fail until `ship` creates the paths).

## 6. Hand over
- UI/audio changes or non-trivial architectural/contract decisions → **design**.
- Otherwise → **ship**.
Report the change id, branch, unasked calls, and untested scenarios.
