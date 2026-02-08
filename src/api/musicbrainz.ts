import axios from 'axios';

const MB_BASE = 'https://musicbrainz.org/ws/2';

type ReleaseGroup = {
  id: string;
  title: string;
  score?: number;
  'first-release-date'?: string;
  'primary-type'?: string;
};

type ReleaseGroupSearchResponse = {
  'release-groups': ReleaseGroup[];
};

function escape(s: string) {
  return s.replaceAll(`"`, `\\"`);
}

function yearFromDate(date?: string): number | null {
  if (!date) return null;
  const y = Number.parseInt(date.slice(0, 4), 10);
  return Number.isFinite(y) ? y : null;
}

function tokenize(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function jaccard(a: string, b: string) {
  const A = new Set(tokenize(a));
  const B = new Set(tokenize(b));
  if (!A.size || !B.size) return 0;

  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

function pickBest(groups: ReleaseGroup[], wantedTitle: string) {
  let best: { g: ReleaseGroup; score: number; sim: number } | null = null;

  for (const g of groups) {
    const mb = g.score ?? 0;
    const sim = jaccard(g.title ?? '', wantedTitle);
    const albumBoost = g['primary-type'] === 'Album' ? 15 : 0;

    const combined = mb + albumBoost + Math.round(sim * 40);
    if (!best || combined > best.score) best = { g, score: combined, sim };
  }

  if (!best || best.sim < 0.35) return null;
  return best.g;
}

async function searchReleaseGroups(query: string, limit = 10) {
  const { data } = await axios.get<ReleaseGroupSearchResponse>(
    `${MB_BASE}/release-group`,
    {
      params: { query, fmt: 'json', limit },
    },
  );

  return data['release-groups'] ?? [];
}

async function findOriginalYear(artist: string, title: string) {
  {
    const q = `releasegroup:"${escape(title)}" AND artist:"${escape(artist)}"`;
    const groups = await searchReleaseGroups(q, 5);
    const best = pickBest(groups, title);
    const y = yearFromDate(best?.['first-release-date']);
    if (y) return y;
  }

  {
    const q = `artist:${escape(artist)} AND releasegroup:${title}`;
    const groups = await searchReleaseGroups(q, 25);
    const best = pickBest(groups, title);
    return yearFromDate(best?.['first-release-date']);
  }
}

export { findOriginalYear };
