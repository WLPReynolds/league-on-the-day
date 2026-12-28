// Reads openfootball's plain-text season files (Football.TXT).

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Every game in a file, played or not: { season: "2026/2027", games: [{ date, time, home, away }] }.
 * A date line covers the games below it, and a game without a time shares the one above.
 * Most dates leave out the year, so it comes from the season in the title.
 */
export function parseFixtures(text) {
  const title = /^=.*?(\d{4})\/\d{2,4}/m.exec(text);
  if (!title) return { season: null, games: [] };
  const start = parseInt(title[1], 10);
  const games = [];
  let date = null, time = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*[#=]/.test(line)) continue;
    const d = /^\s*(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*\s+([A-Z][a-z]{2})[a-z]*\s+(\d{1,2})(?:\s+\d{4})?\s*$/.exec(line);
    if (d && MONTHS.includes(d[1])) {
      const m = MONTHS.indexOf(d[1]) + 1;
      date = (m >= 7 ? start : start + 1) * 10000 + m * 100 + parseInt(d[2], 10);
      time = null;
      continue;
    }
    const g = /^\s+(?:(\d{1,2})[:.](\d{2})\s+)?(\S.*?)\s+v\s+(\S.*?)(?:\s{2,}.*|\s+\d+-\d+.*|\s+\[.*)?$/.exec(line);
    if (!g || !date) continue;
    if (g[1]) time = `${g[1].padStart(2, '0')}:${g[2]}`;
    games.push({ date, time, home: g[3], away: g[4] });
  }
  return { season: `${start}/${start + 1}`, games };
}

const plain = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/['’.]/g, '')
  .replace(/\b(a?fc)\b/g, '').replace(/\s+/g, ' ').trim();

/** The app's name for an openfootball club ("Hull City AFC" -> "Hull City"), or null. */
export function matchClub(raw, ...lists) {
  for (const names of lists) {
    const hit = names.filter((n) => plain(n) === plain(raw));
    if (hit.length === 1) return hit[0];
  }
  return null;
}
