---
name: ship
description: Build, verify, review, and merge an approved change (or no-folder refactor/tooling/docs change, or triage results branch) end to end — worktree, reuse-first sub-agents, tests, formality gate, self-check, draft PR, fix-driven fresh review rounds, final CI check, and squash merge.
---

# Ship a change

You coordinate; sub-agents may implement independent tasks. Merge only when the gate exits 0, the suites are clean and independent review has ended (§4); exit 3 is the owner's to merge, never yours (§5.4). Formats: `specs/README.md`, `changes/README.md`.

## 1. Start
- Behaviour change (fix included) without a change folder? Run **spec** first.
- Any message leaving something with the owner ends with a `Waiting for you` block (`../spec/templates/waiting-for-you.md`).
- Work on the change branch in a worktree (per `AGENTS.md`). Changes without a folder cut a fresh branch from `origin/main`.
- Read `changes/<id>/` and `git diff origin/main...HEAD -- specs/`. Build only on the owner's build go-ahead (or direct request for ship); `design.md` needs no approval. While `look.md` still says `**Status:** waiting for the owner`, build only non-visual/non-audio parts until picked (the gate fails until then). If >1 step and no `tasks.md`, write one (`../design/templates/tasks.md`, or list in PR body if no folder).
- **Triage results branch** (only `review:` updates and deleted change folders): skip §2, verify with the formality gate alone, then PR → review → merge.

## 2. Build
- **Reuse first:** Search the repo before writing new code. Extend or refactor existing code instead of duplicating; keep one home per concern. Brief sub-agents to report what they reused.
- **Parallel sub-agents:** Delegate independent task groups with exact tasks, tests, files, `AGENTS.md` rules, and unique scratch prefixes. **Only you commit.**
- **Tests:** Every new/changed scenario gets its `PROOF` `test:`; new logic (parsers, pure functions, state machines, protocols) gets unit tests. Genuinely untestable scenarios stay without `PROOF` and go under `## Not verified` (never human checks or `pass`/`fail`).
- **Built UI profiles:** If `tools/gate/config.json` defines `design.profiles` and UI changed, build to profile standards (tokens only, all applicable component states), add automated tests for applicable profile checks (or justify omissions in `## Not verified`), and render-compare each board state before review.
- **Truthful specs & docs:** Never silently weaken a scenario; if code cannot meet it, stop and ask the owner. Keep specs, `code:`/`test:` paths, boards (no committed images), and nearest READMEs aligned in the same commits; reset every named spec to `review: unreviewed`.

## 3. Verify & Draft PR
1. Commit per `AGENTS.md` commit style (add `Doc-Impact: none; <reason>` when a nearest README intentionally stays unchanged).
2. Run `node tools/gate/gate.mjs --local` until it exits 0, or 3: nothing fails, and the owner merges (§5.4). Exit 1 is a finding to fix.
3. Run all suites `AGENTS.md` names for touched paths (recording command, result, and head SHA). If a test fails, rerun once; if still red, test on `origin/main` — pre-existing failures are logged in `## Tests` and don't block; new failures block.
4. **Self-check:** Run every check of `review-checklist.md` on your branch + planned PR body, fix findings, commit, and re-run gate + affected suites.
5. Push and open a **draft** PR (`gh pr create --draft`, or ready if the repo disallows drafts) so CI runs once on the final head. Title follows `AGENTS.md` commit style; body has `## What and why` (with Looks), `## Reuse`, `## Change` (with partner PR if cross-repo), `## Tests` (head SHA named once), `## Review`, and `## Not verified`.

## 4. Independent Review
1. Launch a **fresh** reviewer (new sub-agent or headless run) that wrote none of the code, briefed with `.agents/skills/ship/review-checklist.md`, worktree path, PR number(s), change id, round number, and (from round 2) prior findings/resolutions and last reviewed SHA.
2. Fix every finding (or answer with a code/spec/rule citation if genuinely wrong). Commit, **self-check** `git diff <last-reviewed>..HEAD` against `review-checklist.md`, re-run gate + touched suites, push, and log in `## Review` (`R1 F2 [minor] <finding> → fixed`, naming no commit SHA).
3. **The fixes decide the next round:** Run another round iff any fix (including self-check fixes) is **code**, or a `blocker`/`major` was answered rather than fixed (a rejected answer is fixed, or escalated only if it needs access, money, or another party's decision). Otherwise review ends. Non-code fixes are READMEs, comments, change folders, PR body, non-behavioural wording, and test-gap-only additions with PROOF lines where `## Tests` quotes the new test failing against reverted code then passing. When in doubt, treat as code.
4. **Round 4+ scope & round 6+ stop:** From round 4, reviewers check only the fix diff and prior items. If round 6 or later fails with a `blocker`/`major` requiring a code fix or disputed answer, stop without merging and hand those findings to the requester with a recommendation (split, re-plan, or drop the scenario) — never ask whether to review again or merge as is.

## 5. Merge & Cleanup
1. Fetch `origin/main`; if moved, merge it in and re-run gate + affected suites. Ensure all tasks are ticked and named specs are `review: unreviewed` (except triage branches). Any post-review change beyond a clean `origin/main` merge, task ticks, and non-code §4.3 fixes needs a review round.
2. Update PR body, run `node tools/gate/gate.mjs --local --pr <n>` (exit 0 or 3), and confirm local suites are green on the final head.
3. Mark ready (`gh pr ready <n>`) and watch CI (`gh pr checks <n> --watch`). Green checks alone never mean you may merge: read §5.4 first. On a CI failure, return to draft (`gh pr ready <n> --undo`), fix, self-check, and run another review round if §4.3 calls for one. If GitHub never starts a runner (e.g. Actions quota), note under `## Not verified`, tell the owner, and rely on local suites.
4. **Owner-merge / hold stop:** If `gate.mjs` exits 3 or says `the owner merges this PR; agents never do`, `gh pr checks <n>` lists a check of that name (`skipping`: it is neutral, neither failed nor waived), this is a partner repo without `specs/`, or `gh pr view <n>` shows a `hold` label or owner hold comment, do **not** merge — remove local worktree, keep remote branch, and hand to the owner.
5. Re-verify `git merge-base --is-ancestor origin/main HEAD` (if false, return to §5.1). Only when `gate.mjs --local` exited 0 on this head, squash-merge (`gh pr merge <n> --squash --match-head-commit <sha> --subject "<PR title> (#<n>)" --body "<why + trailers>"`). Never use `--admin`. Cross-repo: merge the dependency first.
6. Delete remote branch (`git push origin --delete <branch>`) and local worktree (`git worktree remove <path>`). Report PR link, merge commit, features awaiting review (with `## Review` location), and untested scenarios.
