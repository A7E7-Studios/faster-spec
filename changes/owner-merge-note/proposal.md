---
title: A red gate means something to fix, and the owner's merge gets a grey note of its own
capabilities:
  - gate/owner-paths
  - agents/ready-once
---
# A red gate means something to fix, and the owner's merge gets a grey note of its own

## Why

The gate fails its check `protected` on every pull request that touches the gate, a workflow, a
skill or the agent rules, so that only the owner merges it. That check fails the CI job always,
while a project that starts report-only has every other finding leave the job green. So on GitHub
red only ever means "the owner merges", and a real finding is green: people learn to ignore red.
The owner saw a pull request whose only failure was `protected` and asked whether a check that is
red on purpose is good practice. It is not, and the owner agreed to this: red only for real
findings, "the owner merges" as a separate neutral note, real enforcement as a step of its own.

## What changes

- **`gate` stays green when the only thing to say is that the owner merges.** Its summary still
  says so, with the paths. Scenarios: "The owner's merge alone leaves the job green", "A change to
  the agent rules names the owner and the file". Paths: `tools/gate/lib/checks.mjs`,
  `tools/gate/lib/index.mjs`, `tools/gate/lib/report.mjs`, `.github/workflows/gate.yml`.
- **A grey check of its own says it on the pull request**, named "the owner merges this PR; agents
  never do", on the head commit. A later push that touches no such path has none; a note GitHub
  refuses turns the job red. Scenarios: "A later push that leaves the owner paths alone has no
  note", "A note that cannot be put there fails the job", "A finding turns the job red and the note
  stays", "A pull request rewrites the gate and its workflow". Paths: `tools/gate/owner-note.mjs`,
  `.github/workflows/gate.yml`.
- **The gate exits 3 for it**, where 0 passes, 1 fails and 2 is a usage error, everywhere and
  report-only too. Scenarios: "What the gate exits with", "A gate that cannot tell who merges
  fails". Path: `tools/gate/gate.mjs`.
- **An agent merges only on exit 0.** Scenarios: "Every check is green and the gate exits 3", "An
  agent reads only the list of checks", "The gate's owner-merge result is no failure"
  (`agents/ready-once`). Paths: `.agents/skills/ship/SKILL.md` (opening, 3.2, 5.2 to 5.5),
  `.agents/skills/ship/review-checklist.md`; `AGENTS.md`, `README.md`, `changes/README.md` and the
  gate's README say the same.
- **The gate's JSON report is version 2.** `protected` is no longer in `wouldFail` or `blocking`: a
  reader of version 1 that looked for it there reads `ownerMerges` instead, and `conclusion` can
  now be `owner-merges`.

**What builds on earlier work.** The branch `owner-merge-narrowed` specified, and never built, the
exit code 3, the green job and the hand-over; they are taken from it, with its spec's path
`gate/owner-paths`. Its call "no label, a summary and a notice carry the message" gives way to the
note. Its other half stays there, untouched ([Out of scope](#out-of-scope)). `draft-until-ready`
decided that ship treats a red `protected` as the owner's merge; that holds, and its cause is gone.

**What a project does on its next sync**: nothing for the note; `gate.yml` brings its permission. A
script of its own that reads the gate's exit code or JSON takes 3 and version 2 into account, and an
`AGENTS.md` of its own that says the `protected` check fails is reworded. A project whose `gate` is
a required check reads the first call below before it syncs.

## Review

At a desk. Run `node tools/gate/gate.mjs --local` on this branch: it exits 3, and its first line
says who merges. Read "Protected paths" in `tools/gate/README.md` and ship's steps 5.3 to 5.5.
Then, in a private project after its sync, open a pull request that edits `AGENTS.md`: `gate` is
green, the grey check stands beside it, and a push that takes the edit back out has no grey check.
This repository cannot show it yet (the second call).

## Settled questions

- **Q1 Is a check that is red on purpose good practice**: no; `gate` is red only for real findings,
  and "the owner merges" is a separate neutral note. Rejected: leaving `protected` red.

## Calls for the owner

- **A required `gate` no longer holds these merges on GitHub.** Where a project made `gate` a
  required check, its red also stopped an agent's merge on GitHub itself; after the sync only the
  agents' rules do, and GitHub's auto-merge would go through too. Basis: GitHub takes `neutral` as
  passed ([About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)).
  This repository has no branch rule at all, so here nothing gets weaker. Alternative for such a
  project: set up the enforcement below before it syncs.
- **The gate does not run on this repository's own pull requests.** GitHub blocks
  `pull_request_target` on public repositories by default
  ([Default policy](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target#default-policy-for-pull_request_target));
  every run here since 2026-12-07 ended as `startup_failure`, 16 of them. Private projects are not
  affected. Bringing it back is a setting: an Actions policy that allows the event here.
  Alternative: the event `pull_request`, which would let a pull request rewrite its own gate.
- **Real findings red in the projects** (`reportOnly`). This change does not switch it. It takes
  `"reportOnly": false` in the project's `tools/gate/config.json`, in a pull request the owner
  merges. From then on each failing check turns `gate` red: `specs`, `changes`, `history`,
  `budgets`, `links`, `readme` (code changed without its README or a `Doc-Impact` line), `pr` (no
  `## Tests` or `## Review` in the description), `kit` (an edited copy of the kit) and `design`.
  A problem already on main fails only a pull request that touches the file, or the spec's or the
  change's folder, it sits in, with three exceptions: one that touches any kit file answers for every edited kit
  file, one that writes anything under `specs/` answers for `specs/domains.json`, and a missing file
  of the `design` block fails every pull request. Run the gate with `--local --pr <n>` on the open
  pull requests first: it shows what would be red. Until the switch, `gate` in those projects is
  never red for a finding, only for a broken run.
- **A neutral check, not a commit status.** Basis: `design.md`. It is the only way with a neutral
  state. GitHub advises against making check runs with the job's token, because one may be filed
  under another workflow of the same commit and then not count as a required check; this note must
  never be one, so what remains is that its line may carry another workflow's name. Alternative: a
  commit status, which GitHub recommends; it shows a green tick, which on "the owner merges" reads
  like "done". Changing it is one function and one permission.
- **A note that cannot be written turns the job red.** Basis: green without the note would tell an
  agent to merge. Alternative: only a warning in the log.

## Out of scope

- **Real enforcement on GitHub.** The exit code, the note and the skills are rules that agents
  follow; GitHub does not enforce them, because agents work with the owner's account and GitHub
  cannot tell the two apart. What it takes:
  1. **An account of the agents' own**: a second GitHub user or a GitHub App, with write access but
     not admin, and on no bypass list. Agents push, open pull requests and merge with its token;
     the owner's login is no longer on the machines where they work, or not within their reach.
  2. **`.github/CODEOWNERS`** naming the owner for each path of `protectedPaths`, itself included.
  3. **A rule on `main`**: changes only through a pull request, with "require review from code
     owners" and "dismiss stale pull request approvals when new commits are pushed", so that nobody
     pushes more onto an approval and merges that. A pull request that touches such a path then
     waits for the owner's approval, and an agent's merge is refused.

  It needs the second account because an author cannot approve their own pull request
  ([Approving a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/approving-a-pull-request-with-required-reviews)):
  with one account, the owner would lock themselves out or have to bypass the rule each time, and
  an agent on that account could bypass it as well. To check first: whether the plan offers such
  rules on private repositories. The note and exit 3 stay useful then: they say in advance what
  GitHub would refuse.
- **A branch that shortens the list is judged by its own shorter list** when the gate runs locally,
  since `--local` reads the branch's `config.json`; the job in CI reads main's. So it was before.
  Judging with the merge base's list as well closes it; a change of its own.
- **A shorter list of protected paths, and kit syncs that agents merge**: the other half of
  `owner-merge-narrowed`, for the owner to take up or drop.
