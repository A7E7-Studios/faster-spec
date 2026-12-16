---
title: A researched approach before questions
review: unreviewed
code:
  - .agents/skills/spec/SKILL.md
  - .agents/skills/spec/templates/approach.md
  - .agents/skills/spec/templates/proposal.md
  - .agents/skills/design/SKILL.md
---
# A researched approach before questions

## Summary

When you ask for a change, the agent first finds out how the question is already settled: in your
own product, in comparable products and in the field's standard. It then brings you one approach, in
the simplest shape that does the job, to confirm or comment on. You are asked only the decisions
that are yours to take; everything else is decided, listed with the reason, and yours to overrule.
Your go-ahead carries the change through its spec and its design, where you pick its look. Before
it is built you are asked once more, and that go-ahead carries it to its merge; on the way you are
asked only what is yours to decide or to merge.

## Requirements

### Requirement: Research comes before the first question
When a request leaves a decision open, the spec skill SHALL look up how the product itself, the
product it replaces, comparable products and the platform's or the field's standard settle it,
each finding with its source, before it asks the owner anything, because an owner who is asked
what a lookup answers has to send the agent to look it up anyway.

#### Scenario: A decision the standard settles is not asked
- **GIVEN** a request with an open decision that the platform's guidelines settle
- **WHEN** the spec skill brings its approach
- **THEN** the decision is listed as decided, with the guideline as its basis, and is no question

#### Scenario: The owner names a product the research missed
- **WHEN** the owner answers the approach by naming a product or a practice to follow
- **THEN** the skill looks it up, revises the approach and shows what changed

### Requirement: The simplest shape is proposed
The spec skill SHALL propose the shape that extends what the product already has and SHALL add no
option, mode, setting or guard the request does not need, because the owner otherwise has to ask
for the simple version of a simple feature.

#### Scenario: An option nobody asked for is left out
- **GIVEN** a request to sort a list by date
- **WHEN** the spec skill brings its approach
- **THEN** the list is sorted by date, with no setting for the order

### Requirement: Only the owner's decisions are asked
The spec skill SHALL ask the owner only a decision whose other answer changes what is built, that
the research does not settle and that is costly to change after the build, and SHALL settle every
other one without asking, as a call for the owner with its basis, a row of design's Decisions
table or the proposal's Review, because a question whose recommended answer is always taken costs
the owner a wait and teaches them to stop reading the questions.

#### Scenario: What each kind of decision becomes
| The decision | It becomes |
|---|---|
| settled by a fact, the standard or the product's own way, whatever it concerns | a call for the owner, with its basis |
| not settled by the research: what is in scope, and in which order | a question |
| not settled by the research: what costs money, or leaves the device | a question |
| not settled by the research: stored data that cannot be restored | a question |
| an edge case, a default or a wording | a call for the owner, with its basis |
| a library, a data structure, the shape of a test | a row of design's Decisions table |
| where the owner reviews, when AGENTS.md says | the proposal's Review, unasked |

#### Scenario: A request to act is not a numbered question
- **WHEN** the work needs the owner to allow an install or a download
- **THEN** the skill asks it plainly, outside the numbered questions of the change

### Requirement: The owner confirms one approach
When the research and the decisions are done, the spec skill SHALL bring the owner one approach in
the fixed form of `templates/approach.md` (what gets built, the calls it took with their basis,
what is out of scope and what waits for the owner) and write nothing before the owner confirms it,
because one page to confirm or comment on, laid out the same each time, takes the owner minutes
where rounds of questions take days.

#### Scenario: An approach with no open question
- **GIVEN** a request whose every decision the research settles
- **WHEN** the spec skill brings its approach
- **THEN** the owner is asked one thing: whether to go ahead with it

#### Scenario: A comment revises the approach
- **WHEN** the owner comments on the approach instead of confirming it
- **THEN** the skill revises the approach and asks a further question only where the comment
  opens a decision that is the owner's

### Requirement: The build has a go-ahead of its own
When the owner has confirmed the approach, the skills SHALL write its spec and its design without
asking for a further go-ahead, the technical design's included, SHALL ask the owner once more
before the build, and SHALL then take the change through its build and review to the merge,
stopping only for the pick of a look, a decision or a merge that is the owner's, the owner's hold,
or a review that does not end, because the build is the step the owner starts, while an approval
of each document before it only makes the owner wait.

#### Scenario: What stops a confirmed change
| Reached | The change |
|---|---|
| the spec is written | goes on to its design; without one, asks whether to build it |
| a look is drawn | waits for the pick; the technical design goes on |
| the technical design opens a decision that is the owner's | asks that one question |
| the design is done: the look drawn, the technical design written where one is needed | asks whether to build it |
| the owner says to build it | is built, reviewed and merged; what is seen or heard waits for the pick |
| the review keeps a blocker or a major open past the rounds the ship skill allows | stops, with each open finding listed for the owner |
| the owner put the pull request on hold | stops until the owner lifts it |
| the pull request touches a protected path | waits for the owner to merge it |

#### Scenario: A request for the spec alone stops at the spec
- **GIVEN** the owner asked for the spec and nothing further
- **WHEN** the spec is written
- **THEN** the skill stops there and says what comes next
