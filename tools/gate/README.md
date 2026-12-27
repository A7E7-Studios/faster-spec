# Gate

The deterministic formality gate: it checks that a branch keeps the repository's formats (specs,
their boards and review state, change folders, living docs, byte budgets, links, the nearest README
and the PR description), that a project's copy of the kit is as its lock says and its design system
is in place, and that the branch touches nothing only the owner may merge. It judges form, never
whether the code is right; tests and the independent review do that. The formats it enforces are
defined in `specs/README.md` and `changes/README.md`.

No npm dependencies; Node 22 or later; nothing to install.

```
node tools/gate/gate.mjs --local [--pr <n>]                          # this branch, strict
node tools/gate/gate.mjs --base <rev> --head <rev> [--pr <n>]        # CI (.github/workflows/gate.yml)
```

In CI the job runs on GitHub's `ubuntu-latest`, or on the one self-hosted runner label or scale set
the repository's or organisation's Actions variable `CI_LINUX` names (a comma list is one label).
When no runner with that label is online, the job queues, the check stays pending, and GitHub
cancels it after 24 hours. It executes nothing from the pull request; use ephemeral runners, so no
earlier job can have changed the tools it runs with.

| Option | Does |
|---|---|
| `--local` | head `HEAD`, base `origin/main` (or `--main`, or `--base`); always strict unless `--report-only`; with `--pr <n>` the description is read through `gh api` |
| `--base <rev>`, `--head <rev>` | judge the head's changes since its merge base with the base; CI passes `--base HEAD`, the main it just checked out |
| `--main <ref>` | main, default `origin/main`; CI passes `--main HEAD` |
| `--pr <n>` | also run the `pr` check on PR n's description |
| `--pr-body <file>` | read that description from a file instead |
| `--report-only` | print what would fail and exit 0, or 3 when the owner merges |
| `--json-out <file>`, `--json` | write the JSON report to a file (in CI, for `owner-note.mjs`); print it instead of the summary |
| `--config <file>`, `--repo <dir>` | another config; another repository |

Exit: **0** pass, **1** fail, **2** usage or setup error (an unknown option, a revision that does not
resolve, no merge base, an unreadable config or PR description), **3** nothing fails and
[the owner merges this PR](#protected-paths), never an agent. In GitHub Actions
(`GITHUB_ACTIONS=true`) and without `--local`, `reportOnly: true` in `config.json` makes a failing
run exit 0 and head its summary `WOULD FAIL`; every other run is strict unless `--report-only`, so
`--base origin/main --head HEAD --pr <n>` gives the same verdict as `--local --pr <n>`. Report-only
never turns a 3 into a 0.

The summary on stdout is Markdown — a verdict line, a table of checks, the paths that make the PR
the owner's to merge, every failing finding with `file:line`, then information (each `review` value
the PR sets first) — so CI appends it to `$GITHUB_STEP_SUMMARY` unchanged.

## What it reads

The head only as git objects (`git ls-tree`, `git cat-file`, `git diff`, `git log`), never the
working tree, and it runs nothing from the head. In CI the working tree is main's checkout, so the
gate's code and `config.json` are main's and a PR cannot rewrite its own gate. Locally, commit
first: uncommitted edits are not seen.

Every check looks at the PR's changes since the merge base of base and head. Sizes are git blob
sizes, the same on every OS whatever the checkout's line endings.

The PR description comes from `--pr-body`, else from the Actions event payload
(`GITHUB_EVENT_PATH`) when it is the same PR, else from `gh api`.

## Checks

| Check | Fails when |
|---|---|
| `specs` | a capability folder breaks the format ([specs/README.md](../../specs/README.md)): its path (`specs/<domain>/<capability>/spec.md`, both kebab-case, the domain in `specs/domains.json`); its front matter (`title`, `review` one of `unreviewed`, `approved`, `changes-requested`, `code` with at least one path, no other key); its body (one `# <title>` equal to the title, a non-empty `## Summary`, an optional `## Looks` of Looks lines, then `## Requirements`; each `### Requirement:` a statement of one paragraph holding `SHALL` and `because`, then at least one `#### Scenario:`; each scenario's optional steps, one `**WHEN**` and one `**THEN**` with at most one `**GIVEN**` first and `**AND**` after any, then an optional table, then its PROOF lines, each `test: <path>[::<selector>]`); a `code` or `test:` path missing at head (a folder ends `/`, a file does not); scenario slugs repeated; a board a Looks line names missing from the folder's `looks/`, without the line's `id`, or loading anything from outside itself (in a start tag, `src`, `poster`, `srcset`, `imagesrcset`, an object's `data`, or `href` and `xlink:href` on any element but `a` and `area`; in CSS, `url(…)`, `@import` or `image-set(…)`; a `data:` URL or a `#fragment` stays inside); a board no Looks line names, or any other stray file; an image or video file anywhere under `specs/` or `changes/`; `specs/domains.json` unreadable; `specs/systems.json`, when present, not a list of `{ id, title, purpose, paths }` (kebab-case unique ids, non-empty title and purpose, paths present at head, no path declared by two systems); or a spec not `review: unreviewed` when the PR adds it, changes its text or its boards, or carries a change folder that names it |
| `changes` | a `changes/<id>/` with an id that is not kebab-case, no `proposal.md`, a file other than `proposal.md`, `looks.html`, `look.md`, `design.md` and `tasks.md`, a `looks.html` loading anything from outside itself (read as a board is, in `specs`), a `look.md` whose status line is `**Status:** waiting for the owner`, or front matter that breaks the format (`title`; `capabilities`, `<domain>/<capability>` items each with a spec at head; optional `removes`, the capabilities it deletes, each with no spec at head and one at the merge base, or already removed by a change folder on main; at least one item in the two; no other key); a file directly in `changes/` other than its README; a PR that changes a spec's text or a file under its `looks/` without adding or modifying a change folder whose `capabilities` names the capability; or a PR that deletes a spec without one whose `removes` names it (`removes` answers only for a spec the PR deletes) |
| `history` | an added line of a living doc, outside code fences and inline code, matches a rule in `config.json`: a PR or issue reference, a cross-repo reference (two or more name characters before `#`), an ISO date outside a PROOF line, `used to` (not after `is`, `was`, `be`, `get` and their forms), `(ruled`, work promised for later (`follow-up PR`, `pull request`, `issue`, `ticket`, `task` or `work`; `to be done`, `will be added` or `is planned` + `later`), `TODO`. Write a hex colour as inline code: a bare `#333` reads as a PR reference |
| `budgets` | a changed file over its byte budget is new, or grew since the merge base |
| `links` | a relative link or anchor on an added line of a changed `.md` does not resolve at head; or a link anywhere else that resolved at the merge base no longer does, because the PR deleted or renamed a file of any kind or a folder, or changed a doc's headings |
| `readme` | code changed under a folder whose nearest `README.md` did not change, and no commit in range carries `Doc-Impact: none; <reason>`; or a `Doc-Impact` line reads otherwise |
| `pr` | with `--pr` only: the PR changes code and its description lacks a non-empty `## Tests` or `## Review` |
| `kit` | in a project that carries the kit (it has `tools/kit/lock.json`): a file the lock lists is missing or holds other bytes than its git blob id; a file under a path the kit owns is neither in the lock nor one the project owns (`projectOwned`, its `tools/gate/config.json` among them); or the PR deletes the lock. A drift main already had is information for a PR that touches neither a kit file nor the lock (a change to the project's own files touches neither). Skipped where there is no lock, the kit's own repository among them ([tools/kit](../kit/README.md)) |
| `design` | with a `design` block in `config.json`: its `tokens` or `brief` file, or a file its `profiles` names, is missing at head. Skipped without the block |
| `protected` | never for a path the PR touches: that is the result `OWNER MERGES`, not a failure ([Protected paths](#protected-paths)). It fails only when it cannot answer (it crashed), report-only or not |

Rules the table leaves implicit:

- **Old problems are not this PR's.** A capability folder, change folder, `specs/domains.json`,
  `specs/systems.json` or kit copy the PR touches answers for every problem it has. One it does
  not touch fails only on problems it did not have at the merge base — a `code`, `test:` or
  system path this PR deleted, a capability a pending change names that this PR removed; the rest
  are listed as information. A PR that writes anything under `specs/` answers for
  `specs/domains.json`.
- **A spec's text** is its title, Summary, Looks lines, requirements and scenarios (steps and
  tables, whitespace collapsed, so re-wrapping a bullet changes nothing), without PROOF lines,
  `code` and `review`. Its boards count with it: a PR that adds, edits or deletes a file under a
  capability's `looks/` changes that spec's text. A PR that changes only PROOF lines, only `code`
  paths, only `review` values, only `specs/systems.json`, or only deletes change folders needs no
  change folder. A deleted change folder is not a written one.
- **The review.** A spec the PR adds, whose text or boards it changes, or that a change folder it
  adds or modifies names in `capabilities`, is `review: unreviewed` at head. A `review` that
  differs from the merge base on any other spec is a review result: a notice at the top of the
  information, naming the capability and the value it sets.
- **An untested scenario** (no PROOF line) is valid; the `specs` summary counts it.
- **Code**, for `readme` and `pr`, is any path outside `*.md`, `specs/` and `changes/`, except a
  `.meta` sidecar (as Unity writes) of a Markdown file or of a folder (at head or at the merge base). The nearest
  README is looked up at head, then at the merge base for a deleted folder; when it is the root
  `README.md` the result is information only.
- **Ignored paths** (`config.json` `ignore`: vendored packages and samples) are no check's
  concern in `history`, `budgets`, `links` and `readme`, and the overview lists no component under
  them. `pr` still counts them as code.
- **Budgets** take the first matching pattern, and one with `"bytes": null` leaves its files
  unbudgeted; an over-budget file that did not grow is information.
- **Links**: `http(s):` and other schemes, and paths leaving the repository, are not checked; an
  anchor matches a GitHub heading slug (repeats get `-1`, `-2`) or an HTML `id`/`name`, ignoring
  case. Links already broken at the merge base are counted as information.

## Protected paths

The rules agents work by, the procedures they follow, their permissions and hooks, and the tools
that judge and list their work never change through a PR that merges itself. A PR that touches any
path matching `config.json` `protectedPaths` is the owner's to merge, and the ship skill never
merges it. The globs match without regard to case, as a Windows checkout loads `claude.md` for
`CLAUDE.md`. Every repository protects the globs below; one may add its own owner paths to its
`config.json`.

| Glob | Covers |
|---|---|
| `tools/gate/**` | this gate: its code and `config.json` |
| `tools/overview/**` | the overview index, which the to-review list is read from |
| `tools/setup-agents/**` | the setup that links the skills and configures the agents |
| `tools/kit/**` | the sync command and the project's lock, which the `kit` check reads |
| `.github/**` | what GitHub reads from the repository: the workflows (`gate.yml` among them), `CODEOWNERS`, templates |
| `CODEOWNERS`, `docs/CODEOWNERS` | the other two places GitHub reads code owners from |
| `**/.agents/skills/**` | the skills, at the root and in any subtree |
| `**/AGENTS.md`, `**/CLAUDE.md`, `**/CLAUDE.local.md` | the agent rules, at the root and in any subtree |
| `**/.claude/**` | agent settings, permissions, hooks and skills, at the root and in any subtree |
| `**/.mcp.json` | the MCP servers an agent is given, at the root and in any subtree |

That is a result of its own, not a failure, since nothing in the PR needs fixing; and it is a safety
boundary, so it stands beside every other result, report-only or not. One sentence says it
everywhere, **the owner merges this PR; agents never do**:

| Where | What says it |
|---|---|
| the exit code | 3 when nothing fails the run, 1 when something does; never 0 |
| the summary | its verdict line, and `### The owner merges` with the paths |
| the JSON report | `ownerMerges: true`; `conclusion` is `owner-merges` when no check fails |
| the pull request | a check of its own, named with that sentence, beside a green or red `gate` |

### The note on the pull request

After the gate, the CI job runs `owner-note.mjs` on the JSON report. When the owner merges, it
creates a check run on the PR's head commit with the conclusion `neutral`: GitHub counts it neither
as failed nor as pending, and `gh pr checks` lists it by its name as `skipping`. Its text gives the
paths as the summary does, and the checks with findings, since a report-only `gate` is green with
them.

- **It belongs to one commit.** A push starts without it, so it is gone once the PR no longer
  touches a protected path. A second run on the same commit never removes it.
- **Without it the job is red.** When GitHub refuses the note, `owner-note.mjs` exits 1: a green
  `gate` alone would read as an agent's to merge.
- **It holds no merge.** GitHub takes `neutral` as passed, for a required check and for auto-merge
  alike, so never make it a required check: it is a sign, and what stops an agent is its rules.
  GitHub lists it under any workflow that ran on the commit, not always under `gate`.
- **Its permission** is `checks: write`, the job's one write permission. The token goes to the
  step that writes the note, never to the one that reads the PR.

### Findings that turn CI red

With `"reportOnly": true` a finding leaves `gate` green and stands in its summary as `WOULD FAIL`.
With `"reportOnly": false` in the `config.json` on main, every check of [the table](#checks) that
fails turns `gate` red. To see what that would be, run `node tools/gate/gate.mjs --local --pr <n>`
on open pull requests: it is always strict. The `pr` check reads the description as it was at the
event that started the run, so a description mended later counts from the next push. What red
stops is GitHub's setting: only a required `gate` holds a merge.

## config.json

| Key | What |
|---|---|
| `reportOnly` | `true`: a run in GitHub Actions prints what would fail and does not fail for it ([Findings that turn CI red](#findings-that-turn-ci-red)). `--local` and runs elsewhere ignore it |
| `ignore` | globs of paths that are not ours (vendored packages, samples) |
| `protectedPaths` | globs of the paths only the owner merges ([Protected paths](#protected-paths)) |
| `livingDocs` | `{ include, exclude }`: globs of the living docs, the docs that state what IS and that the history lint reads. Change folders are planning, never living |
| `budgets` | `[{ pattern, bytes }]`: the byte budget of the files a glob matches; the first matching entry wins, and `"bytes": null` means no budget, so a `null` entry placed first exempts what it matches from the entries after it |
| `history` | `[{ id, message, pattern, flags?, skipProofLines? }]`, JavaScript regular expressions |
| `design` | optional: the project's design system, `{ tokens, brief, catalogues?, render?, profiles? }`: `tokens` the repository path of a CSS file of custom properties, `brief` that of the style brief (Markdown), `catalogues` a list of `{ name, open }` (a kebab-case name and a URL template holding `{entry}`), `render` a command, `profiles` a list of one or more repository paths, each the [profile](../design/README.md#profiles) of a kind of application the project builds. The `design` check reads `tokens`, `brief` and `profiles`; the starter names the kit's house style and its web profile |
| `overview.excludeComponents` | globs of folders the overview lists no component from (planning and fixture folders); the gate does not read it |
| `overview.componentMarkers` | file-name globs (no `/`) that make a folder a component in the overview ([its Components](../overview/README.md#components)); without the key, its defaults. The gate does not read it |
| `solutionMap` | optional: `{ repos, pages?, servers?, review? }` for [the Solution map](../solution-map/README.md#config): `repos` the solution's repositories as `{ id, path }`, paths relative to this one; the starter names this repository alone. The gate does not read it |

The values are each repository's own, in its `config.json`. `loadConfig` refuses a mistyped key,
and names the new name of `overview.moduleMarkers` (`componentMarkers`) and
`overview.excludeModules` (`excludeComponents`). A new project starts from
[`config.template.json`](config.template.json), which the tests read too, so they hold in every
repository whatever its own values.

Globs: `**` spans folders, `*` and `?` stay inside one.

## JSON report

```
{ version: 2, reportOnly, conclusion: "pass" | "owner-merges" | "fail", wouldFail: [check ids],
  blocking: [check ids], ownerMerges: true | false,
  pr, base, head, main, mergeBase, changedFiles, docImpact: [{ sha, reason, line }], notes,
  checks: [{ id, title, status: "pass" | "fail" | "skip" | "owner", summary,
             findings: [{ level: "fail" | "owner" | "info", message, file?, line?, notice? }] }] }
```

`blocking` lists what fails the run. `ownerMerges` is independent of `conclusion`: a PR can fail and
be the owner's to merge. Only `protected` has the status and the level `owner`.

## Layout

| File | Holds |
|---|---|
| `gate.mjs` | the command line |
| `owner-note.mjs` | CI's step that puts [the note](#the-note-on-the-pull-request) on the PR |
| `config.json`, `config.template.json` | this repository's config; the starter a new project copies |
| `lib/index.mjs` | `runGate()`, `exitCode()`, `loadConfig()` |
| `lib/checks.mjs` | the checks; `readDomains`, `readSystems` and `specsLayout`, which the overview may reuse |
| `lib/context.mjs` | revisions, changed paths, the Markdown diff, commits, nearest README |
| `lib/kit.mjs` | the lock: `parseLock`, `blobId`, `kitProblems`; shared with [`tools/kit`](../kit/README.md) |
| `lib/spec.mjs` | `parseSpec`, `parseChange`, `parseProof`, `parseLook`, front matter, scenario slugs, the spec text and the derived states (`isTested`, `reviewState`); shared with [`tools/overview`](../overview/README.md) |
| `lib/git.mjs` | reads a repository at a revision through git objects |
| `lib/markdown.mjs` | fences, inline code, heading anchors, links, a document's first heading and paragraph |
| `lib/diff.mjs`, `lib/glob.mjs`, `lib/trailers.mjs`, `lib/pr.mjs`, `lib/report.mjs` | diff parsing, globs, `Doc-Impact`, the PR description, the Markdown summary and the note's content |

## Tests

```
cd tools/gate && npm test        # node --test; builds throwaway repositories in the OS temp folder
```

Every check has passing and failing cases on small repositories built by `test/helpers.mjs`;
`test/units.test.mjs` covers the parsers. The note is posted to a stand-in for GitHub's API, and the
workflow's Gate step runs in bash with a stand-in for the gate. The tests run on
`config.template.json` without its `design` block, since a test repository holds no house style; the
`design` check's tests pass it back in.
