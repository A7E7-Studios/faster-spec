// One build of the map: fetch every repository, build the overview, ask the server of each live
// page whether it answers, and adapt the result into the view model.
import { buildOverview } from '../../overview/overview.mjs';
import { adapt, emptyModel, webBase, OVERVIEW_VERSION } from './adapt.mjs';
import { fetchRepo as fetchOne, remoteUrl } from './sources.mjs';

/** A certificate this process does not trust: a server answered, and the browser judges its certificate itself. */
const CERTIFICATE = /CERT|UNABLE_TO_VERIFY/;

/**
 * What asking an address gives: `answers` (any response at all, or a certificate this process does
 * not trust), `no-server` (the host refuses: nothing listens on that port), `no-host` (no host has
 * that name here), `no-answer` (nothing within 2 s) or `fails` (the connection failed otherwise).
 */
export async function probeUrl(url, get = fetch) {
  try {
    await get(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(2000) });
    return 'answers';
  } catch (e) {
    if (e?.name === 'TimeoutError') return 'no-answer';
    const code = String(e?.cause?.code ?? e?.cause?.errors?.[0]?.code ?? '');
    if (code === 'ECONNREFUSED') return 'no-server';
    if (code === 'ENOTFOUND') return 'no-host';
    return CERTIFICATE.test(code) ? 'answers' : 'fails';
  }
}

/**
 * @param {object} o
 * @param {{ id: string, dir: string }[]} o.repos
 * @param {string|null} [o.pages] the base address of the project's pages
 * @param {object[]|null} [o.servers] the servers the project names for its pages (`solutionMap.servers`)
 * @param {Function} [o.overview] `(repos) => overview JSON`; the kit's overview by default
 * @param {Function} [o.fetchRepo] `(dir) => { state, fetchedAt }`
 * @param {Function} [o.probe] `(url) => what asking it gave`, as `probeUrl` says
 * @param {Function} [o.webOf] `(dir) => GitHub web base | null`
 * @returns {Promise<{ model: object, dirs: Record<string, string>, commits: Record<string, string> }>}
 */
export async function buildMap({ repos, pages = null, servers = null, overview = buildOverview, fetchRepo = fetchOne, probe = probeUrl, webOf = async (dir) => webBase(await remoteUrl(dir)), fromFile = false }) {
  if (fromFile) {
    // A saved overview: no repository is fetched or read; its boards are not served.
    const ov = await overview([]);
    if (ov?.version !== OVERVIEW_VERSION) return { model: emptyModel([{ kind: 'version', found: ov?.version ?? null, reads: OVERVIEW_VERSION }]), dirs: {}, commits: {} };
    const model = adapt(ov, { pages, servers });
    for (const f of Object.values(model.features)) for (const l of f.looks) if (l.kind === 'board') l.unserved = true;
    return { model, dirs: {}, commits: {} };
  }
  const fetched = await Promise.all(repos.map((r) => fetchRepo(r.dir)));
  const states = Object.fromEntries(repos.map((r, i) => [r.id, { ...fetched[i], dir: r.dir }]));
  const present = repos.filter((r) => states[r.id].state !== 'missing');
  const dirs = Object.fromEntries(present.map((r) => [r.id, r.dir]));
  // A map with no overview: each repository's state and banner, and the banners given.
  const plain = (banners) => ({ model: emptyModel(banners, repos.map((r) => ({ id: r.id, name: r.id, commit: null, state: states[r.id].state, fetchedAt: states[r.id].fetchedAt ?? null, web: null, dir: r.dir }))), dirs, commits: {} });
  if (!present.length) return plain([]);
  let ov;
  try {
    ov = await overview(present.map((r) => ({ id: r.id, dir: r.dir, ref: 'origin/main' })));
  } catch (e) {
    return plain([{ kind: 'overview-error', message: String(e.message || e) }]);
  }
  if (ov?.version !== OVERVIEW_VERSION) return plain([{ kind: 'version', found: ov?.version ?? null, reads: OVERVIEW_VERSION }]);
  const webs = Object.fromEntries(await Promise.all(present.map(async (r) => [r.id, await webOf(r.dir)])));
  const commits = Object.fromEntries((ov.repos || []).map((r) => [r.id, r.commit]));
  const ctx = { repoStates: states, webs, pages, servers };
  // Whether a page opens is its server's answer, the same for every path: each origin is asked once.
  const origins = [...new Set(Object.values(adapt(ov, ctx).features).flatMap((f) => f.looks).filter((l) => l.kind === 'page' && l.origin).map((l) => l.origin))];
  const found = await Promise.all(origins.map((o) => probe(`${o}/`)));
  const probes = Object.fromEntries(origins.map((o, i) => [o, found[i]]));
  return { model: adapt(ov, { ...ctx, probes }), dirs, commits };
}
