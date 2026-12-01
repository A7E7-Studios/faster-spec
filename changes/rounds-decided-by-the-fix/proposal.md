---
title: What the fixes change decides the next review round, never a question to the owner
capabilities:
  - agents/review-rounds
  - agents/ready-once
---
# What the fixes change decides the next review round, never a question to the owner

## Why

The ship skill stopped after round 3 whenever a `blocker` or `major` was still open, and listed the
open findings for the owner. The owner then had to say whether to run a fourth round or to merge:
a process question the rules should settle. In one project that carries the kit, a pull request's
round 3 failed on one `major`, a rule that no test failed without; the owner was asked "a fourth
round or merge as is?". Round 4 failed on two such test gaps, and the owner was asked again. The
owner's words:

> Isn't there a clear ruling in the spec so you don't have to ask me about this? I don't want to
> answer useless questions. Either it has to be reviewed again or it hasn't. We can even include in
> the ruling that you can decide based off the change if it has to or not but generally, the
> ruling should be very clear.

Since the rounds ended by severity, five projects that carry the kit merged 82 pull requests with a
review record. By a parse of their `## Review` sections, five failed a round after round 2, three a
round after round 3, and one a round after round 5: it failed rounds up to round 10 of 12. Where a
record says who decided on a round past round 3, it was the owner.

## What changes

- **The fixes decide the next round.** After every round, a passing or a failing one, another round
  follows when any fix, what its self-check fixed included, is code, or a `blocker` or `major` was
  answered rather than fixed. No round follows when every fix is docs (a README, a comment, the
  change folder with its task ticks, the pull request body, a rewording that leaves what a spec,
  skill or AGENTS.md requires as it was) or a test for a test gap, with the PROOF lines naming it,
  that `## Tests` records failing with the code it covers reverted and passing with it in place.
  Everything else is code, and so is a fix in doubt. The skill merges once the review has ended,
  which a failing round can do too: the skill's opening lines, its "Never merge" line and
  `changes/README.md`'s Ship step say so. Scenarios: "Wording follow-ups are fixed without another
  round", "A follow-up fix that changes code gets one more round", "A test gap fixed by a proven
  test needs no further round", "A test for a test gap without its recorded failure gets another
  round", "An answered major gets another round". Paths: `.agents/skills/ship/SKILL.md` §5.4 and
  §5.6, §6.3 (the reviewed head), §6.4 (a failing CI check's fix);
  `.agents/skills/ship/review-checklist.md` check 4 (the self-check confirms the record) and
  Severity.
- **No stop after round 3, and no question to the owner about rounds.** The owner is asked only a
  ruling on a scenario or scope, a finding whose fix the change cannot hold, the hand-off below when
  the owner started the build, and a merge only the owner makes (a protected one, or the other
  repository's side without `specs/`). A finding a later round keeps open after its answer is fixed.
  Scenarios: "A major open after round 3 goes to round 4", "An answer a later round keeps open is
  fixed". Paths: ship §5.2 and §5.8; the old §5.5 goes.
- **From round 4 a round reviews only the fixes**: the diff since the head last reviewed and every
  previous finding and follow-up, fixed or answered; nothing else on untouched code, a `blocker`
  included. The brief names the round's number. Scenario: "A major on untouched code is not raised
  in round 4". Paths: ship §5.1 and §5.5; the checklist's Input and its new *Round 4 and later*.
- **Round 6 or a later round failing with a `blocker` or `major` only another round could settle**
  (a code fix, or an answer to judge) stops the review: no merge; each such finding goes to whoever
  started the build, the agent that briefed the lead or the owner, with one recommendation: split
  the change, re-plan it, or drop the scenario the findings concern. Its docs fixes and proven tests
  for test gaps still end the review. Scenarios: "A failing round 6 goes back to the agent that
  started the build", "A failing round 6 fixed in docs ends the review", "A failing round 5 goes on
  to round 6". Path: ship §5.7.
- **CI once per change**: the pull request is marked ready once the review has ended; a failing
  check's fix after ready is reviewed as the next round when it is code, and no longer counts toward
  a stop at round 3. Scenario: "A check fails after the pull request is marked ready"
  (`agents/ready-once`, whose Summary says the same). Path: ship §6.4.
- The ship skill's description and README.md's line on the skills say the same.

## Review

At a desk: read ship §5 and §6.3–6.4, and the review checklist's Input, check 4, Severity and
*Round 4 and later*. After a project's next sync, its pull requests ask the owner nothing about
review rounds.

## Settled questions

- **Q1 Who decides whether to review again or to merge**: the rules, from what the fixes change; the
  owner is never asked (the owner's words under Why, given when asked "a fourth round or merge as
  is?"). Rejected: the owner decides after round 3.

## Calls for the owner

- **The stop is a failing round 6**, not 5, and only for a `blocker` or `major` another round would
  have to settle. Basis: the parse under Why; a stop at round 5 would have held three pull requests,
  two of which passed in their next round, while round 6 holds only the one that failed up to round
  10; a round 6 failing on a stale README needs no hand-off, as the README's fix needs no round.
  Alternative: round 5; changing it is the number in ship §5.7 and its description line, and in the
  spec's Summary, its requirement and three scenarios.
- **A failing round's fixes can end the review**, not only a passing round's follow-ups, when they
  are docs or proven tests for test gaps. Basis: the pull request under Why failed round 3 on one
  test gap, which a recorded failure settles without a reviewer. Alternative: a failing round always
  gets another round; each test gap would then cost a round.
- **The test-gap record names the code reverted and quotes the failure**, and the self-check's check
  4 confirms it. Basis: that pull request's round 4 found its new test failing only without another
  piece of code than the rule it was for; a revert of exactly the code the finding names shows that
  before the merge. Alternative: a further round for every new test, as before.
- **An answered `blocker` or `major` gets a round, and an answer a later round keeps open is
  fixed.** Basis: only a reviewer can judge an answer, and a builder answering again would run the
  rounds to the stop. Alternative: the owner rules on a disputed answer, one more question for the
  owner.
- **From round 4 nothing is raised on untouched code, a `blocker` included.** Basis: rounds 1 to 3
  have read the whole change, round 1 everything and rounds 2 and 3 every `blocker` and `major`; a
  round that may raise anything anywhere need not end. Alternative: a `blocker` on untouched code
  still raised; a reviewer reading the diff seldom meets one, and the round's scope stays open.
- **A rewording that changes what a spec, a skill or AGENTS.md requires is code.** Basis: in the kit
  the skills are the behaviour, and a scenario's requirement is what the code is held to; the gate's
  own sense of code (not Markdown) serves its `readme` and `pr` checks. Alternative: every Markdown
  file is docs; a changed rule would then go unreviewed.
- **The stop's hand-off goes to whoever started the build.** Basis: in projects where one agent
  briefs another to build, that agent holds the plan the recommendation changes. Alternative: always
  the owner.

## Out of scope

- **A gate check of the test-gap record** in `## Tests`: the gate judges form, and the record's
  truth is the self-check's; a possible later change.
- **Projects that restate the review loop** in their AGENTS.md reword it on their next sync; no
  config key or path changes.
