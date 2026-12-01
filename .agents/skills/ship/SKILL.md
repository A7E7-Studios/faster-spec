---
name: ship
description: Build an approved change end to end and merge it - worktree, sub-agents per independent task, existing code reused before new code is written, a test per scenario, the suites AGENTS.md names, docs, the review reset, the formality gate, a self-check of the whole change, a draft pull request, review rounds by fresh sub-agents, every finding fixed or answered and the fixes self-checked, another round only when what the fixes change calls for one (never a question to the owner whether to review again or merge), a stop when round 6 or a later round fails with a blocker or major only another round could settle, the branch brought up to date with main, then a squash merge. Use when the owner says to build, implement, ship or merge a specified change, a refactor, tooling or docs change that needs no change folder, or a results branch from triage.
---

# Ship a change

You coordinate; sub-agents may do the work. You merge only when the gate and the suites are clean
and the independent review has ended (§5.6). Formats: `specs/README.md`, `changes/README.md`.

## 1. Start

- No change folder, and the work changes behaviour (a fix included): run **spec** first.
- The change's branch, in a worktree as AGENTS.md says, named for the change id. A change without
  a folder gets a new branch from a freshly fetched `origin/main`, its worktree made the same way.
- Read `changes/<id>/` and the spec edits (`git diff origin/main...HEAD -- specs/`). A committed
  board, `look.md` or `design.md` is approved.
- A triage results branch (only `review` values and deleted change folders): no build; verify with
  the gate alone (§3.2), then the pull request, the review and the merge.
- No `tasks.md` and more than one step: write it from `../design/templates/tasks.md` (without a
  folder, keep the list in the pull request body).

## 2. Build

- **Sub-agents** per independent task group. Brief each with its task lines and their tests, the
  files, the AGENTS.md rules for those paths, and a task-unique prefix for scratch files. They share
  your git index and working tree: **only you commit**. Read what each returns before committing it.
- **Reuse first.** Before writing code for a task, look for code that already does it or nearly
  does: search the repository, the modules the change touches and the shared utilities. Integrate
  into it, or refactor it so both uses share one implementation; never add a second version. Keep
  the architecture clean: one home per concern, the existing structure and patterns followed. Brief
  each sub-agent to do the same and to report what it reused.
- **Per task:** the test first where one makes sense (it fails without the work), then the work,
  the test run, and the tick, as the tasks template says.
- **Tests.** Every scenario the change adds or changes has its `test:`, and new logic (pure
  functions, parsers, state machines, protocol handling) has unit tests. A scenario no automation
  reaches stays without one, untested, and the pull request names it under `## Not verified`. Never
  write a human check, `pass` or `fail`.
- **The built look**, when the change alters something seen and the config's `design.profiles`
  names profiles. Build to each profile's Standards: components from the library, tokens only,
  every state that applies, its transitions, any size. Write each of its Checks that applies as a
  test, a task each, and run them with the suites; one that cannot apply goes under
  `## Not verified` with its reason. Then render each screen the board draws (`design.render`, or
  AGENTS.md's route) and compare it with its board section, state by state, and fix what differs.
  The checks are scripts that assert on the build; never hand a sub-agent pictures to judge in
  their place.
- **Specs match the code.** When the code cannot meet a scenario as written, stop and ask the
  owner; never weaken a scenario silently. The ruling goes into the spec and `proposal.md`.
- **Docs, in the same commits.** The README nearest each changed code path states what the code
  IS; living docs carry no history; every byte budget holds. Every `code:` and `test:` path exists.
- **Looks.** The look is the board the design skill committed; ship draws none. Where the build
  differs from it, say how in the pull request. Every Looks line names a board and a section that
  exist; a board stays self-contained (its CSS inline, nothing from the network). No image,
  recording, clip or frame is ever committed.
- **The review reset.** Every feature the change names (`capabilities` in `proposal.md`) is
  `review: unreviewed`, whether or not its spec text changed: set it where it is not.

## 3. Verify

1. **Commit** in AGENTS.md's commit style; code under a folder whose nearest README rightly stays
   as it is carries `Doc-Impact: none; <reason>`.
2. **Gate**, after committing (it reads commits, not the working tree):
   `node tools/gate/gate.mjs --local`, until it passes, or fails only on `protected` (§6.5).
3. **Suites** AGENTS.md names for what changed; note each command, its result and the head it ran
   on. A red suite: rerun it alone once. Still red: run the same test on `origin/main`. Red there
   too, it is pre-existing: record main's result in `## Tests`; it does not block. Green there, it
   blocks: fix it.
4. **Self-check.** Before round 1, run every check of the review checklist on your branch (12 and
   14 on the pull request body §4 writes), and fix what they find; commit the fixes, then rerun the
   gate and the suites they touch.

## 4. Pull request

Push, then `gh pr create --draft`. It stays a draft through the review rounds and is marked ready
only on its final head (§6.4): a project's CI runs no job on a draft, so each change runs CI once,
while the suites you run (§3.3) are the record of every head before it. Where the repository
cannot hold drafts, open it ready: CI then runs on each head, §6.4's moves to ready and back to
draft fall away, and its wait for the checks and the fix of a failing one stay. Its title becomes the
squash commit's subject, so it follows AGENTS.md's commit style. The body:

| Section | Holds |
|---|---|
| `## What and why` | what changes for the person using it, and why; the Looks lines |
| `## Reuse` | where existing code was reused, or refactored so both uses share it; or `none: <what was searched>` |
| `## Change` | the change id, or `none: <reason>`; the other repository's pull request, if any |
| `## Tests` | each command run and its result, and the head it ran on, named once; updated after the last fix |
| `## Review` | each review round: its findings and follow-ups, and how each was resolved |
| `## Not verified` | what nothing has checked yet: the untested scenarios, anything not run |

A change with a side in the other repository: open both pull requests, each linking the other.

## 5. Independent review

1. A **fresh** reviewer that wrote none of the code: a new sub-agent, or, where there are none, a
   separate headless run (`claude -p`, `codex exec`). Its brief: read
   `.agents/skills/ship/review-checklist.md` and follow it; the worktree path, the pull request
   number (both, for a change across repositories), the change id, the round's number; from round
   2, the previous findings and follow-ups, how each was resolved, and the head last reviewed. A
   gate failure other than `protected` is a blocker; `protected` only means the owner merges, and
   is no finding. It changes nothing.
2. Every finding, a follow-up included: **fix** it, or **answer** it with a reason that cites the
   code, a scenario or a rule. An answer is for a finding that is wrong; work you would rather skip
   is no reason. A finding a later round keeps open after your answer is fixed, unless its fix is
   the owner's (step 8).
3. Commit, and **self-check the fixes**: every check of the review checklist on
   `git diff <head last reviewed>..HEAD`, as its *Round 2 and later* reviews them; fix and commit
   what they find. Then gate, rerun the suites the fixes touch, push, and record the round in
   `## Review`:
   `R1 F2 [minor] <finding> → fixed`, or `→ answered: <reason>`. Name no commit there:
   `## Tests` names the head, once.
4. **The fixes decide the next round.** Read the round's fixes, what their self-check fixed
   included: `git diff <head last reviewed>..HEAD`. A fresh reviewer reviews them in another round
   when any fix is **code**, or when a `blocker` or `major` was answered, not fixed (the next
   reviewer judges the answer). No round follows when every fix is one of these:
   - **Docs**: a README, a comment, the change folder (a task's tick included), the pull request
     body, or a rewording of a spec, a skill or AGENTS.md that leaves what each requires as it was.
   - **A test for a test gap**: tests alone and the PROOF lines naming them, for a finding that no
     test fails without some code X, `## Tests` recording each new test failing with X reverted (the
     revert named, the failure quoted) and passing with X in place. Check 4 of your self-check
     confirms the record.

   Everything else is code: source, tests, config, build and CI files, a string the product shows,
   and text that changes what a requirement, a scenario or a rule requires. A fix in doubt is code.
5. **From round 4, a round reviews only the fixes**: `git diff <head last reviewed>..HEAD`, and
   every previous finding and follow-up, fixed or answered, as the checklist's *Round 4 and later*
   says.
6. **The review ends** when every finding and follow-up of the last round is fixed or answered and
   step 4 calls for no further round, whether that round passed or failed.
7. **When round 6 or a later round fails**, fix what step 4 lets go without a round. A `blocker` or
   `major` left whose fix is code, or whose answer a reviewer must judge, means the change does not
   converge: stop, do not merge, and hand each such finding to whoever started the build (the agent
   that briefed you, or the owner when the owner did) with one recommendation: split the change,
   re-plan it with **spec** or **design**, or drop the scenario the findings concern. No earlier
   round stops for its number.
8. **The owner is asked only what is the owner's**: a scenario the code cannot meet as written, or
   a change of scope (§2); a finding whose fix the change cannot hold (another party's decision,
   access, money); step 7's hand-off when the owner started the build; the merge §6.5 hands over.
   Never whether to run another round or to merge: steps 4–7 decide it.

## 6. Merge

1. **Up to date.** `git fetch origin`; when `origin/main` has moved, merge it in, resolve any
   conflict, rerun the gate and the suites the incoming commits or the resolution touch.
2. **Lands.** Every feature the change names is `review: unreviewed` and every task is ticked (a
   triage results branch keeps the `review` values triage wrote). Commit and push.
3. **Reviewed head.** The final head may differ from the last reviewed head only by a clean merge
   of `origin/main`, the commit of step 2, and the last round's fixes, with what their self-check
   found, that §5.4 lets go without a round. Anything else gets a review round (§5).
4. **Final checks.** Update the pull request body to the final state, then
   `node tools/gate/gate.mjs --local --pr <n>` passes, or fails only on `protected`. The suites are
   green on the final commit (rerun any whose code changed after its run), and `## Tests` names that
   head. CI's gate may be report-only (`reportOnly`): its green proves nothing.

   Then mark it ready, `gh pr ready <n>`, wait a minute for the runs to register, and wait for the
   checks CI runs on that head (`gh pr checks <n> --watch`). A project whose CI runs nothing on
   pull requests has none. The gate's check failing only on `protected` is the owner's merge
   (step 5), not a failure. Any other failing check is a failing suite: put the pull request back
   to a draft (`gh pr ready <n> --undo`), fix it as §3.3 says, self-check the fix as §5.3 does, and
   when §5.4 calls for a round, have a fresh reviewer review it as the next round of §5, briefed
   with the head last reviewed. Then come back to this step. A check that never started (GitHub
   refused the runner, or the account's Actions budget is spent) proves nothing either way: name
   it under `## Not verified`, tell the owner in one line, and go on on the local suites' record.
   When step 7 sends you back because `origin/main` moved, the merged-in head is marked ready
   already: its checks run, and you wait for them here again before the merge.
5. **Owner merges.** When the gate fails only on `protected` (a protected path; the list is in
   `tools/gate/README.md`), or this is the other repository's side while that repository has no
   `specs/`, the owner merges it, never you: with everything else done, hand it to the owner with
   one line saying so, remove your local worktree (`git worktree remove <path>` from outside it;
   the branch stays on the remote for the pull request), and stop here.
6. **Hold.** `gh pr view <n> --json labels,comments,reviews`: a `hold` label, or a comment or
   review of the owner's saying hold, stops here. Only the owner lifts it.
7. **Still up to date.** `git fetch origin` and `git merge-base --is-ancestor origin/main HEAD`;
   when it fails, go back to step 1.
8. `gh pr merge <n> --squash --match-head-commit <final sha> --subject "<pull request title> (#<n>)"
   --body "<the why, in a few lines>"`, the body ending in the branch's `Doc-Impact:` lines and any
   trailer AGENTS.md's commit style requires.
9. **Across repositories:** merge first the side the other depends on; the second waits until the
   first is merged, then runs steps 7 and 8. A side the owner merges (step 5) is handed over the
   same way, and its partner waits for it when it depends on it.

**Never merge** on a red gate (a `protected` failure included: the owner merges those), a failing
suite that is not pre-existing, a review that has not ended (§5.6), or the owner's hold; never the
other repository's side while it has no `specs/`; and never with `--admin` or any other bypass.

## 7. After the merge

- `git push origin --delete <branch>`, then `git worktree remove <path>` from outside the worktree.
- Hand back the pull request link and the merge commit. The features now wait on the owner's
  to-review list: name them, what the proposal's `## Review` says the owner looks at and where,
  and the scenarios left untested.
