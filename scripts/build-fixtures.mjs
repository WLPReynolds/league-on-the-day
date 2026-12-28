#!/usr/bin/env node
// Builds data/fixtures.json: dates and kick-off times for games still to be played this season.
//
//   node scripts/build-fixtures.mjs [folder of openfootball .txt files]
//
// Source: openfootball/england (public domain), downloaded by scripts/fetch-data.sh. It has no
// files for some divisions and its dates can be out of date, so the app works out *which* games
// are left from the results themselves and only uses this file to put dates on them.
// Nothing here may stop the daily results update: a missing download keeps the existing file.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFixtures, matchClub } from './fixtures.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.argv[2] || join(root, 'data-raw', 'of');
const index = JSON.parse(readFileSync(join(root, 'data', 'index.json'), 'utf8'));
const entry = index.seasons.at(-1);
const sd = JSON.parse(readFileSync(join(root, 'data', entry.file), 'utf8'));

let files = [];
try { files = readdirSync(dir).filter((f) => f.endsWith('.txt')).sort(); } catch { /* not downloaded */ }
const parsed = files.map((f) => ({ f, ...parseFixtures(readFileSync(join(dir, f), 'utf8')) }))
  .filter((p) => p.games.length);

if (!parsed.length) {
  console.log('Fixtures: nothing downloaded, keeping the existing data/fixtures.json');
} else {
  const played = new Set(sd.matches.map((m) => `${sd.teams[m[2]]}|${sd.teams[m[3]]}`));
  const names = Object.keys(index.teams);
  const unmatched = new Set();
  const fixtures = [];
  for (const p of parsed) {
    if (p.season !== entry.season) {
      console.log(`Fixtures: ${p.f} is for ${p.season}, not ${entry.season}, so not used yet`);
      continue;
    }
    for (const g of p.games) {
      const home = matchClub(g.home, sd.teams, names);
      const away = matchClub(g.away, sd.teams, names);
      if (!home) unmatched.add(g.home);
      if (!away) unmatched.add(g.away);
      if (home && away && !played.has(`${home}|${away}`)) fixtures.push([g.date, g.time, home, away]);
    }
  }
  if (unmatched.size) console.log(`Fixtures: club names not matched: ${[...unmatched].join(', ')}`);
  fixtures.sort((a, b) => a[0] - b[0] || (a[1] || '').localeCompare(b[1] || '') || a[2].localeCompare(b[2]));
  // One game per line, so the daily commits show what changed.
  writeFileSync(join(root, 'data', 'fixtures.json'),
    `{"season":${JSON.stringify(entry.season)},"fixtures":[\n${fixtures.map((x) => JSON.stringify(x)).join(',\n')}\n]}\n`);
  console.log(`Fixtures: ${fixtures.length} dated games to come in ${entry.season}`);
}
