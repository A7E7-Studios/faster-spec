#!/usr/bin/env node
// Puts the note "the owner merges this PR; agents never do" on a PR's head commit, as a neutral
// check run, when the gate's report says so. CI only (.github/workflows/gate.yml).
//
//   node tools/gate/owner-note.mjs <the report gate.mjs wrote with --json-out>
//
// A step of its own, so the token that writes the note is never in the process that reads the PR.
// Reads GH_TOKEN, GITHUB_API_URL and GITHUB_REPOSITORY.
// Exit: 0 the note is on the PR, or none is due; 1 it could not be put there, which fails the job: a
// green `gate` without its note would read as "an agent may merge".
import fs from 'node:fs';
import { ownerNote } from './lib/index.mjs';

const { GH_TOKEN: token, GITHUB_API_URL: api, GITHUB_REPOSITORY: repository } = process.env;

try {
  const note = ownerNote(JSON.parse(fs.readFileSync(process.argv[2] ?? '', 'utf8')));
  if (!note) console.log('owner-note: none due, no protected path is touched');
  else {
    const res = await fetch(`${api}/repos/${repository}/check-runs`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'gate' },
      body: JSON.stringify(note),
      signal: AbortSignal.timeout(30_000),
    });
    if (res.status !== 201) throw new Error(`GitHub answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    console.log(`owner-note: "${note.name}" is on ${note.head_sha}`);
  }
} catch (e) {
  const cause = e.cause ? ` (${e.cause.code ?? e.cause.message})` : ''; // fetch itself says only "fetch failed"
  console.error(`owner-note: could not say on the PR who merges it, so this job fails: ${e.message}${cause}`);
  process.exitCode = 1;
}
