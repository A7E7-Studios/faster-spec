# Tasks: The spec and design skills are short, and a confirmed change runs to its merge

Each task is one line and names the test that proves it. What an agent does with a skill is
reached by no test; the pull request names those scenarios under `## Not verified`.

## 1. The skills and their templates

- [x] 1.1 Spec in five steps, with `approach.md` and `waiting-for-you.md`; test: node tools/gate/gate.mjs --local
- [x] 1.2 Design in a look part and a technical part, the look saved when drawn; test: node tools/gate/gate.mjs --local
- [x] 1.3 The look template: status, the owner's answers, the board's and the accessibility rules; test: node tools/gate/gate.mjs --local
- [x] 1.4 Ship, its checklist, triage, the web profile, `changes/README.md` and README.md say the same; test: node tools/gate/gate.mjs --local

## 2. The gate

- [x] 2.1 A `look.md` that waits for the owner fails `changes`; test: tools/gate/test/gate.test.mjs::changes: a look that waits for the owner fails until it is picked; a look without a status line passes
- [x] 2.2 A budget of 3072 bytes for each of the two skills, in this repository's config; test: tools/gate/test/units.test.mjs::config: this repository's config loads and protects what every repository protects
- [x] 2.3 Update tools/gate/README.md; test: node tools/gate/gate.mjs --local
