---
title: Questions to the owner
review: unreviewed
code:
  - .agents/skills/spec/templates/waiting-for-you.md
  - .agents/skills/spec/SKILL.md
  - .agents/skills/design/SKILL.md
  - .agents/skills/ship/SKILL.md
  - .agents/skills/triage/SKILL.md
---
# Questions to the owner

## Summary

When an agent needs the owner's decision, the owner gets the questions as a picker with the
recommended answer first, not a wall of text. Whatever waits for the owner stands in one block at
the end of the message, so nothing waits unseen in the middle of a report.

## Requirements

### Requirement: What waits for the owner ends the message
When a message leaves something with the owner, the skills SHALL end it with one `Waiting for you`
block that lists every open item, from earlier messages and sub-agents too, and name none of them
elsewhere in the message, because a question inside a progress report is read past and the work
behind it stands still.

#### Scenario: A look waits while a fix is reported
- **GIVEN** a look that waits for its pick
- **WHEN** the agent reports that another change's fix is merged
- **THEN** the report ends with the block, and the block holds the look's question

#### Scenario: A question is asked once
- **GIVEN** a question the owner has not answered
- **WHEN** the next message goes to the owner
- **THEN** the block lists it under the same number, and no second card asks it

#### Scenario: Nothing is open
- **WHEN** a message leaves nothing with the owner
- **THEN** it has no block

### Requirement: Questions go through the harness's question tool
The spec and design skills SHALL ask the owner through the harness's question tool when it has one,
at most 4 questions per call and 2–4 options each, the recommended option first with its label
ending "(Recommended)", one short description per option and a preview for any example to compare,
because answering a picker is faster and surer than answering a wall of text.

#### Scenario: Five questions in Claude Code
- **GIVEN** a request whose approach leaves five questions to the owner
- **WHEN** the spec skill asks them in Claude Code
- **THEN** the owner gets two question pickers, the first of four questions and the second of the
  fifth and the go-ahead, each numbered question headed with its number and its recommended
  option first

### Requirement: Without a question tool, each option is its own list item
The skills SHALL write the questions as text only for a harness without a question tool, each
option its own top-level list item with its details nested under it, never options run together on
one line and never a plain line straight after a nested list, because Markdown folds such a line
into the last bullet.

#### Scenario: Questions asked as text
- **GIVEN** a harness with no question tool
- **WHEN** the spec skill asks its questions
- **THEN** each question is numbered, each option a list item of its own with the recommended one
  first, and every line renders where it was written
