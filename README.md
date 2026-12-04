[![Bounty](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204)
[![Rank](https://make.fun/badge/news-image-20261204/slur-hunter/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard)
[![Reward](https://make.fun/badge/news-image-20261204/slur-hunter/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204)

# The World in One Day — Friday 4 December 2026

A newspaper front page that sums up the world's news of Friday 4 December 2026
in one image: 17 stories from 6 regions, drawn entirely in code.

The page carries a masthead with the date, a number strip (Nepal toll 5,366;
Lok Sabha seats 850; Papua dead 38; Corum quake 5.5; EU heat cost EUR 112bn;
Horn of Africa aid gap $2.8bn), region bars, four full stories with drawn
scene illustrations (India's women's-quota vote, Nepal's flood toll, Papua's
riots, Syria's navy chief killed in Saudi Arabia), a numbered also-on list of
13 more stories, a world map with 17 numbered pins, a UTC timeline, and a
date-check box that leaves out big stories from other days (the Alaska and
Chiapas quakes, the Mauritania boat disaster, the UAE's Quad exit).

Every story names its source. Every fact was checked against a live news
report on 4 December 2026; nothing is invented.

## Run it

Requires Node 22. The program uses only the Node standard library and needs
no network.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png` (1024x1024 PNG, under 1 MiB). Running it twice
produces byte-identical output.

Built in a session that began after the competition opened (2026-12-04T00:00:00Z).
