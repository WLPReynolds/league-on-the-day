#!/bin/sh
# Downloads the raw results CSVs into data-raw/ (git-ignored).
set -e
mkdir -p data-raw/fd
curl -fsSL -o data-raw/League_Results.csv \
  https://raw.githubusercontent.com/seanelvidge/England-football-results/main/League_Results.csv
curl -fsSL -o data-raw/england_nonleague.csv \
  https://raw.githubusercontent.com/jalapic/engsoccerdata/master/data-raw/england_nonleague.csv
# National League from 2019/20 (football-data.co.uk), one file per season up to the current one.
year=$(date -u +%Y); month=$(date -u +%m)
[ "$month" -lt 7 ] && year=$((year - 1))
y=2019
while [ "$y" -le "$year" ]; do
  code=$(printf '%02d%02d' $((y % 100)) $(((y + 1) % 100)))
  curl -fsSL -A "league-on-the-day" -o "data-raw/fd/EC_$code.csv" "https://www.football-data.co.uk/mmz4281/$code/EC.csv" \
    || echo "No National League file for $code yet"
  y=$((y + 1))
done
# Fixture dates for the current season (openfootball, public domain). Not every division has a file,
# and the app copes without them, so a missing one is never an error.
rm -rf data-raw/of
mkdir -p data-raw/of
season=$(printf '%d-%02d' "$year" $(((year + 1) % 100)))
for f in 1-premierleague 2-championship 3-league1 4-league2 5-nationalleague; do
  curl -fsSL -o "data-raw/of/$f.txt" "https://raw.githubusercontent.com/openfootball/england/master/$season/$f.txt" \
    || echo "No $season fixtures file for $f"
done
echo "Downloaded to data-raw/"
