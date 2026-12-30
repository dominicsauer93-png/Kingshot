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

## From the Optimizer's Red Gear help + presets (sent by Dom 30 Dec 2026)
- The help text's milestone costs match the imbuement table above (120: 10 Mithril + 3 Mythic · 140: 20 + 5 · 160: 30 + 5 · 180: 40 + 10 · 200: 50 + 10).
- **Passing a milestone always pays for it.** Red +39 → +60 pays both +40 and +60 (50 Mithril + 10 Mythic Gear), even though only +60 counts for Expedition. Stopping at +39 / +79 (e.g. Lv 139) avoids paying for the Conquest-only step until you go further.
- **XP lock:** Enhancement XP put into a piece at Red 101+ can't be reforged. Mythic-level (E0–100) pieces can be reforged, so low-value pieces left at Mythic act as an "XP bank".
- Optimizer "Stat priorities" presets (weights; Dom's battles are 50/20/30 marches, Archer-heavy garrison):

| Preset | Inf Health | Inf Leth | Cav Health | Cav Leth | Arc Health | Arc Leth |
|---|---|---|---|---|---|---|
| Early Game Growth (PvE: Vikings, Bear, Mystic Trial) | 1.5 | 0.7 | 0.2 | 0.4 | 0.7 | 1.4 |
| **Early Game Combat** (50/20/30, tank Infantry + Archer DPS) | 1.5 | 0.7 | 0.4 | 1.2 | 0.6 | 1.3 |
| Future-proofed build (gen 4+) | 1.5 | 1.1 | 0.4 | 1.2 | 0.6 | 1.2 |

- Early Game Combat matches Dom's formation. Cavalry Lethality is weighted high (1.2) even though Cavalry is only 20% of a march.
- **Formula (Optimizer help):** Final stat = Enhanced stat × (1 + 0.1 × Mastery). Each Mastery step adds the same +10% of the piece's enhanced stat whatever the Mastery level, so 14 → 15 gives about the same gain as 12 → 13 on an equally enhanced piece — it just costs more Mythic Gear (5 vs 3). Mastery is worth most on high-level pieces ("enhance first, mastery second").
- **Mastery gates the level cap:** M10 → Lv 100 (ascend) · M11 → 120 · M12 → 140 · M13 → 160 · M14 → 180 · M15 → 200. So a piece needs Mastery 13 before it can reach the Lv 160 (+30%) milestone.
- **Reforge:** XP reforge (Lv 0–100 only) is free once a day and returns 100%; Mastery reforge returns only 50% of Forgehammers — the Optimizer never suggests it. It also treats Red XP, Forgehammers, Mithril and Mythic Gear as irreversible (10× cost) so it won't spend them on low-value pieces.
