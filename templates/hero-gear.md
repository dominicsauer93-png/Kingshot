# Hero Gear — Mastery and Red Gear (notes for Claude, not shown in the app)

Source: Kingshot Optimizer tables (xp-costs, forgehammer-costs, imbuement-costs), infographics by #685 Zoro / Strat Game Sloth, sent by Dom 9 Dec 2026.
The app already uses these numbers (`hgFhCumulative`, `hgMythFromMastery`, `HG_ASCEND_STEPS` in `js/core.js`) — all checked and matching.

## Enhancement XP (per piece)
- Cumulative XP: Epic 0 → 80 = 34,820 · Mythic 0 → 100 = 73,320 · Red 101 → 200 = 501,050 · total 0 → 200 = 574,370.
- App's `HG_XP_KNOTS` matches the guide at every level checked (5, 75, 80, 95, 100, 105, 110, 115, 190, 195, 200).
- Red levels are where the XP goes: 100 → 200 costs about 7× the whole Mythic climb.

## Mastery 0 → 20 (per piece)
- Step to level m costs 10 × m Forgehammers; from Mastery 11 it also costs (m − 10) Mythic Gear.
- 0 → 10: 550 FH. 0 → 20: 2,100 FH + 55 Mythic Gear.

## Red Gear imbuement (per piece)
| Gear level | Mastery needed | Mithril | Mythic Gear | Bonus unlocked |
|---|---|---|---|---|
| 100 (ascend) | 10 | — | 2 | — |
| 120 | 11 | 10 | 3 | **Expedition**: troop Attack (Helm/Chest) or Defense (Gloves/Boots) +20% |
| 140 | 12 | 20 | 5 | Conquest: Hero Health +7.5% |
| 160 | 13 | 30 | 5 | **Expedition**: troop Defense (Helm/Chest) or Attack (Gloves/Boots) +30% |
| 180 | 14 | 40 | 10 | Conquest: Hero Attack (Helm/Chest) or Hero Defense (Gloves/Boots) +15% |
| 200 | 15 | 50 | 10 | **Expedition**: troop Attack (Helm/Chest) or Defense (Gloves/Boots) +50% |
- Totals 100 → 200: 150 Mithril + 35 Mythic Gear. With Mastery 20: 90 Mythic Gear a piece. Full set (12): 1,800 Mithril + 1,080 Mythic Gear.
- Ascension needs gear level 100 and Mastery 10+. Enhancement continues from 101.

## How to use it
- **Expedition** bonuses (120, 160, 200) work in all normal battles: rallies, Bear, KvK, events. **Conquest** bonuses (140, 180) only count in Arena and Conquest. So 120 → 160 → 200 are the milestones that matter for Dom's goals; 140 and 180 are mainly stepping stones.
- Guide's advice: free-to-play stop at 120; competitive aim for 160 (60 Mithril + 15 Mythic Gear cumulative).
- Mythic Gear and Mithril are the scarcest items (see `scarcity.md`) — check Dom's targets against this before suggesting buys.

## From a YouTuber's Lucky-chest video (sent by Dom 9 Dec 2026; read from poor auto-captions, so numbers are approximate)
- Lucky Hero Gear chests: about 1.5% Mythic Gear per chest over ~9,200 opened (game says 1%), about 68 XP a chest.
- Once in Red gear, the bottleneck is Mithril + Mythic Gear, not XP or Forgehammers.
- His view: the Optimizer over-weights Forgehammers vs Mithril, and ranks archer/cavalry Health level with their Lethality. He maxes **Infantry Gloves + Chest (Health) first** — infantry is ~60% of a march and takes the damage. The app's order (`HG_STAT_ORDER`, Lethality first) follows the Optimizer; ask Dom before changing it.
- He spends the stockpile on KvK Prep **Day 5** (Hammers / Mithril day) — fits Dom's hold-for-KvK plan.
