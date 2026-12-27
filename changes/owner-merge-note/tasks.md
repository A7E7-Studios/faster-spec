# Tasks: A red gate means something to fix, and the owner's merge gets a grey note of its own

Each task is one line and names the test that proves it. What an agent does with a skill, and how
GitHub draws the note, no test reaches; the pull request names them under `## Not verified`.

## 1. The gate

- [x] 1.1 A protected path is a result of its own, with its paths in the summary and the report; test: tools/gate/test/gate.test.mjs::protected: the summary and the JSON report say who merges and which paths cause it, beside a finding too
- [x] 1.2 Exit 3 for it, 1 for a failure, report-only or not; test: tools/gate/test/gate.test.mjs::protected: the exit code tells the owner's merge from a pass and from a failure, report-only or not
- [x] 1.3 A check that cannot answer still fails the run; test: tools/gate/test/gate.test.mjs::protected: a check that cannot answer fails the run, report-only or not

## 2. The note (after 1)

- [x] 2.1 `owner-note.mjs` puts the neutral check on the head commit; test: tools/gate/test/gate.test.mjs::owner note: a neutral check named for the owner's merge goes on the head commit, with a finding beside it or not
- [x] 2.2 None for a head that touches no protected path; test: tools/gate/test/gate.test.mjs::owner note: a later head that touches no protected path gets none
- [x] 2.3 A refused note fails the job; test: tools/gate/test/gate.test.mjs::owner note: one that cannot be put on the PR fails the job
- [x] 2.4 `gate.yml`: green on 3, the note's step, `checks: write` and no token for the step that reads the PR; test: tools/gate/test/gate.test.mjs::workflow: the job reads the repository and writes checks, runs main's code, and gives no token to the step that reads the PR
- [x] 2.5 Update tools/gate/README.md; test: node tools/gate/gate.mjs --local

## 3. What relied on the red check (after 2)

- [x] 3.1 The ship skill merges only on exit 0, and hands exit 3 or the note to the owner; its checklist says the same; test: node tools/gate/gate.mjs --local
- [x] 3.2 AGENTS.md, README.md, changes/README.md and the spec `agents/ready-once`; test: node tools/gate/gate.mjs --local
