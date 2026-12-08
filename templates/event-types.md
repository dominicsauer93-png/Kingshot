# Event-type templates

## 1. Coin-shop event (example: Waypost Sojourner, 8–13 Dec 2026)
Lasts 5 days. Ends 00:00 UTC (10 am Brisbane). Two tabs:

**Tab A — the event**
- **Pass** (example: Minstrel Legends, A$7.99, 4,500%): unlocks the paid reward row and **doubles the Daily Drill rewards**.
- **Points track**: a reward every 200 points up to ~4,000. After 4,500, every 500 more points = an extra supply chest. Free row: shells, gems (100–150 a step), keys, chests, hero XP, General shards.
- **Daily Drill** (resets 00:00 UTC): login, any purchase, beast kills, Intel missions, troop power, Epic recruitment, and "spend 50 / 150 / 350 / 600 / 1,000 coins". The spend tasks pay coins back plus General shards → spend some coins every day.

**Tab B — the shop** (example: Adventure Stall)
- **Milestone bar**: points (shells) 50 / 200 / 500 / 1,000 / 2,000 / 3,000 / 5,000 → 25 / 75 / 150 / 200 / 300 / 400 / 600 coins (1,750 total).
- **HOT row**: 3 items, 2 a day each — usually Truegold, General shards, Forgehammers. Usually the best value.
- **Favored row**: the big items with low limits — Mithril, Custom Mythic Hero Gear chest.
- **Normal rows**: bundles at 10–100 coins — gov gear materials (Satin, Gilded Threads, Artisan's Vision), Charm Designs / Guides, pet items, speedups.
- **Coin packs**: the standard ladder (`packs.md`) plus a free daily pack.

**What to work out**: total free coins (milestones + Drill), then rank the shop by blockers per coin.

## 2. Ranking event (example: Eternity's Reach, every 14 days)
- Score from one activity; ranks pay fixed rewards (top 10 vs 11–20 etc.).
- Keep in `console-data.json` event notes: date, rank, score, the rank-10 score, and where the gap was.
- Needs after each run: the result screen + the rank-10 breakdown.

## 3. Pass / track event (examples: Hero Rally Path of Honor, Audacious Adventure, Fishing passes)
- Free track + one or two paid tracks at A$7.99 / 14.99.
- Value = sum of the paid row's blockers at the level you will reach. Only buy if you will reach the end.

## 4. Regular shop (Trial, Arena, Swordland, Tidal, Alliance Championship, KvK, Alliance)
- Same items every refresh, limits reset weekly or every 2 weeks.
- Only re-screenshot when the shop looks different or the data is over 45 days old (the app marks it).

## 5. Exchange event (examples: Dragon's Caravan, Champagne Fair, Theater Shop, Halloween)
- Currency earned during the event, a shop that closes with it — **leftovers are lost**.
- Often one "value pack" a day at A$7.99 gives the currency.
