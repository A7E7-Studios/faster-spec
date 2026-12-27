# faster-spec

**Say what it does. Prove it. Review it after it lands.** A small spec workflow for software that
agents build and a person owns: living specs whose scenarios are proven by tests, a review verdict
on each feature, change folders that carry the work in flight, four agent skills that run every
change, a formality gate and an overview index across repositories. Plain files and Node scripts,
no dependencies; a project takes them as a vendored copy pinned by a lock.

## The workflow

```
  request ──► spec ──► design ──► ship ──► (merged) ──► triage ──► approved, or a new change
             research,   the look    build, test,          the owner's verdict
             one         to pick,    gate, review,         on each feature
             approach    the plan    squash merge

  the owner:  go ahead    the pick   go ahead               the verdict
```

| Piece | What it is |
|---|---|
| **Living specs**, `specs/<domain>/<capability>/spec.md` | what one feature does: a Summary and its Looks for people, requirements and scenarios for agents, each scenario proven by `test:` lines, and the owner's verdict in its front matter (`review: unreviewed`, `approved` or `changes-requested`). [Format](specs/README.md) |
| **Change folders**, `changes/<id>/` | one change's working plan: the owner's request, the settled questions, the design picked, the tasks. They land on main with the code and go once the owner has approved every feature they name. [Format](changes/README.md) |
| **Four skills**, `.agents/skills/` | `spec` looks up how each open decision is settled, brings the owner one approach in the simplest shape with only the owner's own decisions as questions, and lists every code path each requirement covers; its go-ahead covers the spec and the design, and a second one, asked before the build, carries the change to the merge; `design` draws the existing screen extended, and a second direction only where a named product does it differently, for the owner to pick, then writes the technical design, which waits for no approval; `ship` builds on the code that is there, tests, gates, runs the reviewer's checks on its own work and on each round's fixes, has fresh agents review it in rounds while the pull request is a draft, each next round decided by what the fixes change, marks it ready on its final head so CI runs once, and merges; `triage` turns the owner's review (notes, or a [CueReview](https://github.com/A7E7-Studios/cue-review) recording) into verdicts and new changes. Claude Code and Codex read the same files |
| **The gate**, `tools/gate/` | a deterministic check of form on every pull request: spec and change formats, the review reset, no images, living docs free of history, byte budgets, links, the nearest README, the PR description, the design contract, the kit copy, and the protected paths only the owner merges. [Its README](tools/gate/README.md) |
| **The overview**, `tools/overview/` | one JSON index (and a plain-text summary) of every feature, its systems, scenarios and tests, review state, the change folders and the components, across repositories. [Its README](tools/overview/README.md) |
| **The Solution map**, `tools/solution-map/` | a local web page over the overview, on 127.0.0.1: what waits for the owner's review, every feature by domain or by system with its Looks and tests, and Start review, which opens CueReview to record the review. [Its README](tools/solution-map/README.md) |
| **The house style and profiles**, `tools/design/` | a starter design system (tokens and a style brief the design skill works from), and a profile per kind of application: the standards its interface is built to (every state of a component, transitions, any size) and the checks ship writes as tests. The kit ships the web profile. [Its README](tools/design/README.md) |

What stays each project's own: its `AGENTS.md` (the rules, the build route, the suites, the commit
style), its `tools/gate/config.json` (the protected paths, the vendored folders, the component
markers, the design contract), `specs/domains.json`, `specs/systems.json`, and the specs and
changes themselves.

## Taking it into a project

The project gets real files, not a submodule (every worktree holds them, and the skills must be
files) and not a package (a Python or Gradle project has no `package.json`). Git and Node 22 or
later; `gh` for the skills.

```
git clone https://github.com/A7E7-Studios/faster-spec ../faster-spec
node ../faster-spec/tools/kit/sync.mjs --project .
```

[`tools/kit/sync.mjs`](tools/kit/README.md) writes every file the kit owns (`kit.json` lists them),
starts `tools/gate/config.json` from [the starter](tools/gate/config.template.json) when the
project has none, and records the kit commit and each file's git blob id in `tools/kit/lock.json`.
Then, in the project:

1. **Config.** In `tools/gate/config.json`, name the project's vendored folders under `ignore`, any
   owner-only paths under `protectedPaths`, its `overview.componentMarkers` when its components
   are not README, `package.json`, `pyproject.toml`, Gradle or Unity folders, its `design`
   contract (the starter points at the house style), and under `solutionMap.repos` every
   repository of the solution, so `node tools/solution-map/solution-map.mjs` opens them all.
2. **Domains and systems.** Write `specs/domains.json`, `[{ "id", "title", "purpose" }]`: the few
   areas the product's features fall into; and `specs/systems.json`, `[{ "id", "title",
   "purpose", "paths" }]`: the parts that run on their own.
3. **AGENTS.md.** The skills read the rules from it: how to make a worktree, the suites a change
   runs (the quality gate), the commit style, where the owner reviews (at a desk, on a device), a
   build's identifier and how to find its commit, the other repository of the solution, and what
   is restricted material. Add `node tools/gate/gate.mjs --local` to its quality gate.
4. **Agents.** Add `/.claude/skills` to `.gitignore` and run `node tools/setup-agents/setup.mjs` in
   each checkout and worktree: it links `.agents/skills` for Claude Code.
5. **CI.** `.github/workflows/gate.yml` runs the gate on every pull request, from main's checkout, so
   a pull request cannot rewrite its own gate. It starts report-only (`reportOnly: true`): findings
   leave it green until the project [turns that off](tools/gate/README.md#findings-that-turn-ci-red).
   A pull request only the owner merges gets a neutral check of its own that says so, never a red
   one. In a public repository GitHub blocks the workflow's event, `pull_request_target`, until an
   [Actions policy](https://docs.github.com/en/actions/how-tos/administer/control-workflow-execution)
   allows it; without one the gate runs only locally. Add `specs/**` and `changes/**` to the
   `paths-ignore` of the project's heavier workflows: a review-only pull request needs only the gate.
6. **Commit** in a pull request; it touches protected paths, so the owner merges it.

## Keeping it in step

```
node tools/kit/sync.mjs --kit ../faster-spec --ref <tag or commit>   # take a newer kit
node tools/kit/sync.mjs --check                                    # is the committed copy as the lock says?
```

A sync refuses, writing nothing, when the project changed one of the kit's files; such a change
belongs in the kit. The gate's `kit` check fails a pull request whose copy differs from its lock:
an edited, missing or extra file under the kit's paths, or a deleted lock. With `tools/kit/**`
protected (the starter config lists it; sync warns when a project's config does not), every sync
is merged by the owner.

## Layout

| Path | What | Synced |
|---|---|---|
| `.agents/skills/{spec,design,ship,triage}/` | the four skills, their templates, the reviewer's checklist | yes |
| `specs/README.md`, `changes/README.md` | the spec and change formats | yes |
| `.github/workflows/gate.yml` | the gate on every pull request | yes |
| `tools/gate/` | the formality gate; `config.template.json` the starter config | yes, but `config.json` |
| `tools/overview/` | the overview index | yes |
| `tools/kit/` | the sync command; `lock.json` in a project | yes, but `lock.json` |
| `tools/setup-agents/` | links the skills for Claude Code | yes |
| `tools/design/` | the house style: tokens and a style brief | yes |
| `tools/solution-map/` | the Solution map, the local page over the overview | yes |
| `kit.json` | what the kit owns, what stays each project's, the starters | no |
| `AGENTS.md`, `specs/domains.json`, `specs/systems.json`, `specs/<domain>/`, `changes/<id>/`, `tools/gate/config.json` | this repository's own workflow, run on itself | no |

## Tests

```
cd tools/gate && npm test
cd tools/overview && npm test
cd tools/kit && npm test
cd tools/setup-agents && npm test
node tools/gate/gate.mjs --local
```

## Licence

MIT, see [LICENSE](LICENSE). The way the `spec` skill asks (facts looked up, a recommended
answer with each question) adapts the `grilling` skill from
[mattpocock/skills](https://github.com/mattpocock/skills) (MIT).
