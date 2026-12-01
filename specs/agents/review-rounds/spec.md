---
title: Review rounds
review: unreviewed
code:
  - .agents/skills/ship/SKILL.md
  - .agents/skills/ship/review-checklist.md
---
# Review rounds

## Summary

Before an agent merges a change, fresh reviewers read it in rounds. Only a blocker or a major
finding fails a round. What a round's fixes change decides whether another round follows: a fix to
code gets one; a fix to docs or wording gets none, and neither does a test added for a test gap,
with the PROOF lines naming it, once the pull request shows it failing without the code it covers.
So nobody is asked whether to review again or to merge. After the first round a reviewer checks the fixes, and from the fourth
round nothing else. The builder runs the reviewer's checks first: on the whole change before the
first round, and on each round's fixes. A change that fails its sixth round or a later one with a
blocker or major only another round could settle stops and goes back to whoever started it, with a
recommendation.

## Requirements

### Requirement: Only a blocker or a major fails a round
The review checklist SHALL fail a round only on an open `blocker` or `major` and list each `minor`
and `nit` under `Follow-ups`, because a round that fails on nits never ends: each round finds new
ones, while blockers and majors are what a further round is for.

#### Scenario: A round with only follow-ups passes
- **WHEN** a round finds a `minor` and a `nit` and nothing more severe
- **THEN** its verdict is `pass`, and both are listed under `Follow-ups`

#### Scenario: A round with a major fails
- **WHEN** a round finds a `major` and two `nit`s
- **THEN** its verdict is `fail`; the `major` is under `Findings`, the `nit`s under `Follow-ups`

### Requirement: The fixes decide whether another round follows
After each round, the ship skill SHALL have a fresh reviewer review the round's fixes, what their
self-check fixed included, in another round when any of them changes code or a `blocker` or
`major` was answered rather than fixed, and SHALL end the review when every fix only changes docs
or wording, or adds a test for a test gap, with the PROOF lines naming it, that the pull request
records failing without the code it covers and passing with it, whether the round passed or
failed, because a further round is for what a code fix can still break and for an answer only a
reviewer can judge, while a round for wording costs more than it finds, and a recorded failure
proves what a reviewer would only read.

#### Scenario: Wording follow-ups are fixed without another round
- **WHEN** round 2 passes with two `nit`s about a README's wording
- **THEN** the lead fixes both, records them in `## Review`, and goes on to the merge without a
  round 3

#### Scenario: A follow-up fix that changes code gets one more round
- **WHEN** round 1 passes with a `minor` whose fix changes code
- **THEN** round 2 reviews that fix; finding no `blocker` or `major`, and its own follow-ups fixed
  in wording, it ends the review without a round 3

#### Scenario: A test gap fixed by a proven test needs no further round
- **GIVEN** round 3 fails on one `major`: a rule no test fails without
- **WHEN** the lead adds a test, and `## Tests` names the rule's code reverted, quotes the test
  failing without it and records it passing with it
- **THEN** no round 4 follows, and the lead goes on to the merge

#### Scenario: A test for a test gap without its recorded failure gets another round
- **WHEN** the lead adds a test for a test-gap finding and `## Tests` quotes no failure of it with
  the code it covers reverted
- **THEN** a fresh reviewer reviews it in another round

#### Scenario: An answered major gets another round
- **WHEN** the lead answers a `major` with a reason instead of fixing it
- **THEN** a fresh reviewer judges the answer in another round

### Requirement: The owner is never asked whether to review again
The ship skill SHALL ask the owner only a ruling on a scenario or on scope, a finding whose fix the
change cannot hold, the hand-off of a change that does not converge when the owner started it, and
the merge of a pull request only the owner merges (one the gate's `protected` check fails, or the
other repository's side while it has no `specs/`), and never whether to run another round or to
merge, because the rules of the rounds settle that, and a question they settle costs the owner time
and adds nothing.

#### Scenario: A major open after round 3 goes to round 4
- **WHEN** round 3 fails on a `major` whose fix changes code
- **THEN** the lead fixes it and a fresh reviewer reviews the fix in round 4; the owner is asked
  nothing

#### Scenario: An answer a later round keeps open is fixed
- **WHEN** round 3 keeps open a `major` the lead answered after round 2
- **THEN** the lead fixes it rather than answering it again or asking the owner

### Requirement: Later rounds review the fixes
From round 2, the reviewer SHALL review the diff since the head it last reviewed, checking that
each fix holds and that nothing it touches broke (the code, its tests, and the spec, README and
comment lines that describe it), and in rounds 2 and 3 raise only a `blocker` or `major` on code
the fixes left unchanged, because re-reading the whole change each round finds new nits on code
that was already accepted.

#### Scenario: A nit on unchanged code is not raised in round 2
- **WHEN** in round 2 the reviewer notices a naming nit in a file no fix touched
- **THEN** the round raises nothing for it

#### Scenario: A fix that leaves its README stale is a finding in round 2
- **WHEN** a fix changes what a command prints and leaves the README line that describes it as it
  was
- **THEN** round 2 raises the stale README line

### Requirement: From round 4 a round reviews only the fixes
From round 4, the reviewer SHALL review only the diff since the head it last reviewed and every
previous finding and follow-up, fixed or answered, and raise nothing on code that diff leaves
untouched beyond what its changes break, whatever the severity, because three rounds have read the
whole change, and a round that may raise anything anywhere need never end.

#### Scenario: A major on untouched code is not raised in round 4
- **WHEN** in round 4 the reviewer notices a missing test for code no fix since round 3 touched
- **THEN** the round raises nothing for it

### Requirement: A change still failing in round 6 goes back to whoever started it
When round 6 or any later round fails with a `blocker` or `major` whose fix is code or whose answer
a reviewer must judge, the ship skill SHALL stop, not merge, and hand each such finding to whoever
started the build (the agent that briefed it, or the owner when the owner did) with one
recommendation: split the change, re-plan it, or drop the scenario the findings concern, because a
blocker or major that still needs a round after five rounds of fixes points at the change's size or
plan, which one more fix does not mend.

#### Scenario: A failing round 6 goes back to the agent that started the build
- **GIVEN** a build another agent briefed the lead to run
- **WHEN** round 6 fails on a `major` whose fix changes code
- **THEN** the lead stops, does not merge, and hands that agent the finding and one recommendation

#### Scenario: A failing round 6 fixed in docs ends the review
- **WHEN** round 6 fails on one `major`, a README a fix left stale
- **THEN** the lead fixes the README and goes on to the merge without a round 7

#### Scenario: A failing round 5 goes on to round 6
- **WHEN** round 5 fails on a `major` whose fix changes code
- **THEN** the lead fixes it and round 6 reviews the fix

### Requirement: The builder checks the change and each round's fixes
The ship skill SHALL run every check of the review checklist on its own branch and its pull request
body before the first round, and on each round's fixes as a later round reviews them, fixing what
they find, because a finding the builder could see costs a whole round when a reviewer finds it,
and a fix often leaves the spec, docs or tests that describe its code stale.

#### Scenario: The self-check runs before round 1
- **WHEN** the lead has committed the build and the gate passes
- **THEN** it runs every check of the review checklist and fixes what they find before it asks for
  round 1

#### Scenario: The self-check of a fix finds the requirement it left stale
- **GIVEN** a round's fix that changes a limit a requirement states
- **WHEN** the lead self-checks that round's fixes
- **THEN** it finds the requirement still stating the old limit and corrects it before the next
  round or the merge

### Requirement: The pull request names no commit a fix makes stale
The ship skill SHALL record a fixed finding as `→ fixed`, naming no commit, and name the head the
suites ran on once in `## Tests`, updated after the last fix, because a commit named in the pull
request goes stale with every later fix and becomes a finding of its own.

#### Scenario: A fix is recorded without a commit
- **WHEN** the lead records a fixed finding in `## Review`
- **THEN** the line ends `→ fixed`, with no commit

#### Scenario: A test record older than head is no finding from round 2
- **WHEN** in round 2 `## Tests` names the head before the fixes
- **THEN** the round raises nothing for it, and ship's final checks name the final head before the
  merge
