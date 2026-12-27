---
title: Paths the owner merges
review: unreviewed
code:
  - tools/gate/lib/checks.mjs
  - tools/gate/lib/index.mjs
  - tools/gate/lib/report.mjs
  - tools/gate/gate.mjs
  - tools/gate/owner-note.mjs
  - .github/workflows/gate.yml
  - .agents/skills/ship/SKILL.md
  - .agents/skills/ship/review-checklist.md
---
# Paths the owner merges

## Summary

Some files decide what agents may do and what checks their work: the gate, the workflows GitHub
runs, the skills, the agent rules and the agents' permissions. A pull request that touches one of
them is yours to merge, never an agent's. The gate tells you so without failing: the check `gate`
stays green, and a grey one beside it reads "the owner merges this PR; agents never do". A red
`gate` then always means that there is something to fix.

## Requirements

### Requirement: A pull request that touches an owner path is the owner's to merge
When a pull request changes a file under a path the config's `protectedPaths` names, the gate SHALL
report it as the owner's to merge and name the paths, because an agent that can change what
constrains it, and merge that change itself, is constrained by nothing.

#### Scenario: A change to the agent rules names the owner and the file
- **WHEN** a pull request changes `AGENTS.md`, a skill, a workflow or the gate's config
- **THEN** the gate's summary says "the owner merges this PR; agents never do", with the path
- **PROOF** test: tools/gate/test/gate.test.mjs::protected: a PR that touches the gate, the overview, a workflow, a skill or the agent rules is the owner's to merge, nested ones too
- **PROOF** test: tools/gate/test/gate.test.mjs::protected: the summary and the JSON report say who merges and which paths cause it, beside a finding too

#### Scenario: A gate that cannot tell who merges fails
- **GIVEN** a project whose gate only reports its findings
- **WHEN** the check of the owner's paths crashes
- **THEN** the run fails
- **PROOF** test: tools/gate/test/gate.test.mjs::protected: a check that cannot answer fails the run, report-only or not

### Requirement: The owner's merge is a result of its own
The gate SHALL tell the owner's merge apart from a pass and from a failure in its exit code, its
summary and its report, because a red check for an expected state teaches people to ignore red,
and a plain pass would tell an agent to merge.

#### Scenario: What the gate exits with
| The pull request | The gate says | Exit |
|---|---|---|
| fails nothing, touches no owner path | pass | 0 |
| fails a check, touches no owner path | fail | 1 |
| fails a check, touches an owner path | fail, and the owner merges | 1 |
| fails nothing, touches an owner path | nothing fails, the owner merges | 3 |
| has findings that are only reported, touches an owner path | would fail, the owner merges | 3 |
- **PROOF** test: tools/gate/test/gate.test.mjs::protected: the exit code tells the owner's merge from a pass and from a failure, report-only or not

### Requirement: The pull request carries a neutral note
When the owner merges a pull request, the gate's CI job SHALL put a check of its own on the head
commit, neutral and named "the owner merges this PR; agents never do", because the job's own colour
is kept for findings, and whoever reads only the list of checks must still learn who merges.

#### Scenario: The owner's merge alone leaves the job green
- **WHEN** the job runs on a pull request that touches an owner path and has no finding
- **THEN** `gate` is green, and the neutral note stands beside it
- **PROOF** test: tools/gate/test/gate.test.mjs::workflow: the Gate step is green for the owner's merge and red for a finding or a broken run
- **PROOF** test: tools/gate/test/gate.test.mjs::owner note: a neutral check named for the owner's merge goes on the head commit, with a finding beside it or not

#### Scenario: A finding turns the job red and the note stays
- **GIVEN** a project whose gate does not only report
- **WHEN** a pull request touches an owner path and breaks a rule of the gate
- **THEN** `gate` is red for the finding, and the neutral note stands beside it
- **AND** the note names the check that failed, as it does where the gate only reports and is green
- **PROOF** test: tools/gate/test/gate.test.mjs::workflow: the Gate step is green for the owner's merge and red for a finding or a broken run
- **PROOF** test: tools/gate/test/gate.test.mjs::owner note: a neutral check named for the owner's merge goes on the head commit, with a finding beside it or not

#### Scenario: A later push that leaves the owner paths alone has no note
- **GIVEN** a pull request whose head carries the note
- **WHEN** a push takes its change to an owner path back out
- **THEN** the new head gets no note
- **PROOF** test: tools/gate/test/gate.test.mjs::owner note: a later head that touches no protected path gets none

#### Scenario: A note that cannot be put there fails the job
- **WHEN** GitHub refuses the note
- **THEN** the job is red and says why, so `gate` is never green without the note it owes
- **PROOF** test: tools/gate/test/gate.test.mjs::owner note: one that cannot be put on the PR fails the job

### Requirement: The job that writes the note runs nothing from the pull request
The gate's CI job SHALL run only main's code, hold no permission but to read the repository and to
write checks, and give its token to no step that reads the pull request, because it runs with the
repository's trust on changes anyone can send.

#### Scenario: A pull request rewrites the gate and its workflow
- **WHEN** a pull request changes `gate.yml` and the gate's code
- **THEN** main's own versions judge it, and the step that reads it has no token
- **PROOF** test: tools/gate/test/gate.test.mjs::workflow: the job reads the repository and writes checks, runs main's code, and gives no token to the step that reads the PR

### Requirement: An agent hands the owner's merge over
When the gate exits 3 or the pull request carries the note, the ship skill SHALL leave the merge to
the owner, because the merge is the one step at which the owner sees such a change.

#### Scenario: Every check is green and the gate exits 3
- **WHEN** the review has ended, every check is green and the gate exits 3 on the final head
- **THEN** the ship skill does not merge, and tells the owner that the merge is theirs

#### Scenario: An agent reads only the list of checks
- **WHEN** an agent runs `gh pr checks` on such a pull request and nothing else
- **THEN** the list holds a check named "the owner merges this PR; agents never do"
