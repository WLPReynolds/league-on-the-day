# League on the Day

A PWA that shows where any English league club stood in the table on any date since 1888, the full tables for every division that season, and the club's most recent result.

Opens on Manchester City by default. Below the summary, four views:

- **Table**: every division's table on the date.
- **Season**: the club's position after each day's games through that season, with won/drew/lost dots.
- **History**: final position in every season, with the tiers stacked so promotions and relegations show as jumps. Tap a season for its record, then open its final table, season graph or results.
- **Results**: every league game the club played that season, with the position after each, then the games still to play.

## Coverage

| Tier | Seasons | Source |
|---|---|---|
| 1–4 | 1888/89 to now | [Sean Elvidge, England-football-results](https://github.com/seanelvidge/England-football-results) (built on engsoccerdata) |
| 5 | 1999/00 – 2018/19 | [James Curley, engsoccerdata](https://github.com/jalapic/engsoccerdata) |
| 5 | 2019/20 – now | [football-data.co.uk](https://www.football-data.co.uk/englandm.php) (club names mapped in `scripts/build-data.mjs`) |
| 6 (North/South) | 2012/13 – 2018/19 | engsoccerdata |

Tables are calculated from results using the rules of the time: 2 points for a win until 1980/81, goal average until 1975/76 then goal difference. Points deductions (`scripts/deductions.mjs`) apply from the day they were imposed, including changes on appeal; where the date isn't known they apply to the final table only. Tiers 1–4 are covered in full (pre-1996 from a single source), tier 5 in part. Expunged records (Wigan Borough 1931, Accrington Stanley 1962) and Leeds City's 1919 takeover by Port Vale are applied from the date they happened.

Tables show promotion, play-off, relegation and re-election lines for each season's rules (`scripts/zones.mjs`), and the top flight's European places by league position. On the final table, clubs that actually qualified for Europe (from 1969/70, `scripts/europe.mjs`; Intertoto routes left out) and play-off winners are shaded.

## Fixtures

Which games a club has left is worked out from the results (everyone plays everyone home and away), so it covers tiers 1–5 and a fixture goes as soon as its result arrives. Dates and kick-off times come from [openfootball/england](https://github.com/openfootball/england) (public domain) where it has a file for the division; as of December 2026 that is the Premier League and Championship. Other divisions show "Date TBC", and pick up dates by themselves if openfootball adds them. Its dates can lag behind changes for television and cups.

## Data

```sh
npm run data   # download the CSVs into data-raw/ and rebuild data/
```

The build writes `data/index.json` (seasons and clubs), one `data/seasons/YYYY-YYYY.json` per season, and `data/history.json` (every club's final position each season, for the History graph; `npm run build-history` rebuilds just that), and `data/fixtures.json` (dates of games to come; `npm run build-fixtures`). A GitHub Action (`.github/workflows/update-data.yml`) does this every morning and commits the data if there are new results or fixtures; it can also be run by hand from the repo's Actions tab.

The empty `.nojekyll` file tells GitHub Pages to publish the files as they are, skipping its Jekyll build.

## Develop

```sh
npm start      # static server on :8080
npm test
```

The version number appears in `package.json`, `src/app.js`, `sw.js` and `index.html`; the tests check they match.
