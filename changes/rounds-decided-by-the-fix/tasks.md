# Tasks: What the fixes change decides the next review round, never a question to the owner

Each task is one line and names the test that proves it. The scenarios of `agents/review-rounds`
and `agents/ready-once` are agent behaviour no automation reaches; the pull request names them
under `## Not verified`.

## 1. The ship skill and the review checklist

- [x] 1.1 Ship §5.1 and §5.2: the round's number in the brief; a finding a later round keeps open after its answer is fixed, unless its fix is the owner's; test: node tools/gate/gate.mjs --local
- [x] 1.2 Ship §5.4–5.6: the fixes decide the next round (code, docs, a test for a test gap with its recorded failure; an answered `blocker` or `major` gets a round); from round 4 a round reviews only the fixes; the review ends when no further round is called for; test: node tools/gate/gate.mjs --local
- [x] 1.3 Ship §5.7 and §5.8: a failing round 6 or later stops and goes to whoever started the build with one recommendation; the owner is asked only what is the owner's, never whether to review again or merge; the stop after round 3 goes; test: node tools/gate/gate.mjs --local
- [x] 1.4 Ship §6.3 and §6.4: the reviewed head may differ by the fixes §5.4 lets go without a round; a failing CI check's fix is the next round when §5.4 calls for one; test: node tools/gate/gate.mjs --local
- [x] 1.5 Ship's description line, its opening lines and its "Never merge" line: the merge waits for the review to end (§5.6); test: node tools/gate/gate.mjs --local
- [x] 1.6 Checklist: the round's number under Input; check 4 confirms a test-gap test's record; Severity names ship §5.4; *Round 4 and later*; test: node tools/gate/gate.mjs --local
- [x] 1.7 The specs `agents/review-rounds` and `agents/ready-once`, and this change folder; test: node tools/gate/gate.mjs --local
- [x] 1.8 Update README.md's line on the ship skill to state what it does; test: node tools/gate/gate.mjs --local
- [x] 1.9 `changes/README.md`'s Ship step: the merge once the review has ended; test: node tools/gate/gate.mjs --local
