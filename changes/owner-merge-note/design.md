# Design: A red gate means something to fix, and the owner's merge gets a grey note of its own

## Context

`gate.yml` runs on `pull_request_target`: main's workflow and main's code, the pull request read as
git objects. `runGate()` returns the report, `gate.mjs` turns it into an exit code. Only
`checkProtected` finds the owner's merge, and it reported it as a failure that report-only never
covers.

## Decisions

### The signal on the pull request

| | Neutral check run | Commit status | Label | A job of its own |
|---|---|---|---|---|
| Permission | `checks: write` | `statuses: write` | `issues: write` or `pull-requests: write`, which also edit, close and comment | none |
| States | has `neutral` | `error`, `failure`, `pending`, `success`; none neutral | none | a job cannot end neutral; green when due, `skipped` when not |
| `gh pr checks` | its name, `skipping`; exit 0 | its name and description, `pass`; as `pending` it keeps `--watch` waiting until the merge | not listed | its name, `pass`; `skipping` when nothing is due |
| Merge box | in the list of checks, not as failed | in the list of checks, a green tick | not in it | in the list of checks, a green tick |
| Required check, auto-merge | `neutral` passes a required check | `success` passes, `pending` holds | no part in either | green and `skipped` pass |
| A later push | belongs to the old commit: gone | the same | stays until a run removes it; a draft runs nothing | the same as a check run |
| Cost | one request in the job | the same | two requests | a second runner, a billed minute |

**Chosen: the neutral check run**, written by a step of the job `gate`. It is the only one whose
state is neither good nor bad, the state itself tells a machine apart from every job, and it goes
by itself when a push leaves the paths alone. Why not the others: a status as `success` puts a
green tick on "the owner merges", and as `pending` never lets `gh pr checks --watch` end; a label
outlives its reason and is in no list of checks; a job reads `skipping` exactly when an agent may
merge.

GitHub advises against check runs made with the job's token: it may file one under any workflow
run of the same commit, and a required check counts only in its workflow's newest run. A draft
pushed and then marked ready does give two runs on one commit here. The note is never a required
check, and both runs are in the list GitHub returns for a commit (seen on this repository's own
pull requests), so only the workflow's name on its line can be off.

Sources: [check runs](https://docs.github.com/en/rest/checks/runs),
[commit statuses](https://docs.github.com/en/rest/commits/statuses),
[permissions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#permissions),
[check runs created with `GITHUB_TOKEN`](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks#check-runs-created-with-github_token-stay-expected),
[required checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches),
[auto-merge](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/automatically-merging-a-pull-request),
[`gh pr checks`](https://github.com/cli/cli/blob/trunk/pkg/cmd/pr/checks/aggregate.go).

### The rest

| Decision | Chosen | Alternatives, and why not | Sources |
|---|---|---|---|
| How an agent's machine check sees it | exit 3, in every environment; the workflow alone turns it green, beside the step that writes the note | exit 0 with a line of text: an agent that reads only the code merges; exit 0 in GitHub Actions only: a project's own workflow would go green without a note | `owner-merge-narrowed`, its calls |
| The name of the check | the whole sentence, one constant for the verdict, the findings and the note | a short name with the sentence as its title: `gh pr checks` prints no title | `aggregate.go`, above |
| Who holds the token | a step of its own, on the JSON report | `gate.mjs` posts it: the token would sit in the process that parses the pull request | [Hardening a `pull_request_target` workflow](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target#hardening-a-pull_request_target-workflow) |
| How it is sent | Node's own `fetch` | `gh api`: a self-hosted runner may not have `gh` | `gate.yml`, `CI_LINUX` |
| `protected` that crashes | still fails the run, report-only or not | a finding like the others: a report-only run would go green without knowing who merges | `lib/index.mjs` |

## What it touches

| Area | Detail |
|---|---|
| Modules and READMEs | `tools/gate/` and its README; `README.md`, `AGENTS.md`, `changes/README.md`; the ship skill and its checklist |
| Code reused | `checkProtected`, `ALWAYS_BLOCKING`, `formatSummary`; the note's text comes from the summary's own lines |
| Formats and contracts | the gate's JSON report, version 2; read by `owner-note.mjs`, by no other tool of the kit |

## Test plan

| Scenario or logic | Test |
|---|---|
| the exit codes and verdict lines | `tools/gate/test/gate.test.mjs::protected: the exit code tells the owner's merge from a pass and from a failure, report-only or not`, new |
| the summary and the report | `tools/gate/test/gate.test.mjs::protected: the summary and the JSON report say who merges and which paths cause it, beside a finding too`, new |
| the note, its absence, its refusal | `tools/gate/test/gate.test.mjs::owner note: …`, three new, against a stand-in for GitHub's API |
| the job's colour, permissions and token | `tools/gate/test/gate.test.mjs::workflow: …`, two new; the Gate step runs in bash |
| what the ship skill does on exit 3 | none: untested, because no test reaches an agent's behaviour |
| the note in GitHub's own list of checks | none: untested, because only a run on GitHub shows it |

## Risks

- **GitHub shows the note otherwise than expected.** Neutral check runs made with a job's token
  stand in the list of checks on other public repositories' pull requests, as `skipping` in `gh pr
  checks`. The first pull request of a synced project shows ours.
- **An agent merges on green all the same.** It could before, on red. The skill now asks for exit 0
  and names the note; only the enforcement in the proposal makes it impossible.
