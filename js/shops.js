"use strict";
/* =====================================================================
   SHOP GUIDE — every shop, event shop and pack you've shown me, with what to buy.
   Reference data (not your progress), so it lives in code, not console-data.json.
   seen = date of the screenshot it came from. Add new shops by dropping screenshots in shops/inbox.
   ===================================================================== */
const SHOP_RULES=[
  "Only buy packs at 3,000% or more — then rank by what they give for your blockers, not the %.",
  "Blockers right now: Mythic Gear (hero gear), Gilded Threads (governor gear), Charm Designs.",
  "Shards: every hero to 4★ is the goal. 5★ costs 600 per hero — only Charles, Ava, Yang and Wee & Woo (main lineups, 30 Nov). Everyone else stops at 4★.",
  "Hall of Heroes sells every season except the newest — Gen 8 (Diego, Liz, Luna) came out 7 Dec 2026, so S7 (Ava, Wee & Woo, Charles) should unlock next.",
  "From ~1 Mar 2027 (predicted, Gen 9): Gen 7 heroes join the gold key loot pool — free S7 shards, so don't spend on Charles.",
  "Monthly budget A$150 (from 13 Dec 2026) — resets on the 1st."
];
// seasons, for the Hall of Heroes chests
const HERO_SEASON={S1:"Helga, Jabel, Amadeus, Saul (shards: Jabel, Saul only)",S2:"Zoe, Hilde, Marlin",S3:"Eric, Petra, Jaeger",S4:"Margot, Rosa, Alcar",S5:"Long Fei, Thrud, Vivian",S6:"Triton, Sophia, Yang",S7:"Ava, Wee & Woo, Charles"};
// what the mystery items are
const ITEM_KEY=[
  ["Gold chest (spool, scroll, cloth)","Governor gear materials — random: Satin, Gilded Threads or Artisan's Vision"],
  ["Grey “?” chest (armour)","Lucky Hero Gear Chest — random hero gear item, small chance of Mythic Gear"],
  ["Red Custom Mythic chest","1 Mythic Gear of your choice"],
  ["Orange puzzle piece","General Mythic shard — any Mythic hero except Amadeus and Helga"],
  ["Purple puzzle piece","Epic general shard — not for your Mythic heroes"],
  ["Blue crystal","Mithril"],["Red / gold bottle","Elite Spices (master affinity)"],
  ["Orange puzzle piece with a house","Mythic General Decoration Component — upgrades certain Mythic decorations"],
  ["Brown leather patch “100”","100 Hero Gear Enhancement XP"],
  ["Grey claw stone","Common taming mark"],["Lion badge","Pet promotion medallion"]
];
const SHOP_DB=[
  {n:"New Year's Convoy (New Year Celebration)",cur:"Clover coins (8,335 on 1 Jan 2027)",when:"1–8 Jan 2027 (seen 1 Jan, 7d 18h left; the clover game tab ends a day earlier)",seen:"2027-01-01",
   best:["Lucky Hero Gear chest HOT (18, 30 a day) — every day, your #1 blocker is Mythic Gear (~1.5 per 100 chests). Keep ~540 coins a day for it","General Master Emblems (60) × 17 → Wilson Lv 60 → 70 — Masters is your weakest area (grade C)","Charm Designs (12) × 80 → one more charm step (you were 52 short on 1 Jan)","Mithril (800, limit 30) — confirmed 1 Jan: put every coin left after the HOT chests, Emblems and Designs here. You had 6; Lv 140 needs 20 a piece, Lv 160 another 30"],
   skip:["2027 decorations (45,000 / 2,500) and the 2027 avatar (500) — looks only","Truegold (11), speedups (13 / 16) — you have enough","Forgehammers (28) and the plain Lucky chest (28) — only after the HOT chests and blockers","Gov gear gold chest (28) — random, Gilded Threads not guaranteed"],
   items:[["Lucky Hero Gear chest (HOT, 30 a day)",18,30],["2027 decoration (big)",45000,1],["2027 decoration",2500,48],["2027 avatar",500,1],["Truegold",11,2000],["Mithril (blue-white crystal, confirmed 1 Jan)",800,30],["General Mythic shard",100,100],["Lucky Hero Gear chest",28,720],["Forgehammer",28,720],["General Master Emblem",60,300],["Elite Spices",60,300],["100 Master's Manuscripts",100,220],["Gov gear gold chest (random)",28,720],["Artisan's Vision",11,1800],["Charm Design",12,1600],["Charm Guide",12,1600],["1 h speedup",13,1400],["1 h training speedup",16,9999]],
   note:"Coins come from the New Year Celebration tabs (daily missions, the clover chest at 50 keys, the 1,000-coin badge at 50). The clover grid game needs tickets (0 on 1 Jan)."},
  {n:"Hall of Heroes — new Marks (S8 / Luna)",cur:"New Marks of Valor (1 on 13 Dec)",when:"During Hall of Heroes (seen 13 Dec, ~2d 19h left)",seen:"2026-12-13",
   best:["Luna shard — 10 Marks (limit 370). Gen 8: counts for the Hero Ascension Fund; keep unused until KvK Prep Day 2","Get Marks with gems in A Hero's Witness (150 gems each) — keep ~204K gems for the two Roulette runs","Later: S7 widget chest (18) for Ava / Wee & Woo widgets once Luna's shards are covered","10K Enhancement XP × 10 — 1 Mark each"],
   skip:["General Mythic shard (12) — the Luna shard is cheaper for Luna","Season shard chests for heroes already at their star target"],
   items:[["Luna shard",10,370],["General Mythic shard",12,100],["S7 shard chest",9,500],["S7 widget chest",18,300],["S6 shard chest",8,500],["S6 widget chest",16,300],["S5 shard chest",7,500],["S5 widget chest",14,300],["S4 shard chest",6,500],["S4 widget chest",12,300],["S3 shard chest",5,500],["S3 widget chest",10,300],["S2 shard chest",5,500],["S2 widget chest",10,300],["S1 shard chest",5,550],["S1 widget chest",10,300],["Epic shard (purple)",3,550],["10K Enhancement XP",1,10]],
   note:"Each chest gives 1 shard or 1 widget of your choice from that season. Dec run: S8's Luna shard is sold on its own; no S8 widget chest."},
  {n:"Hall of Heroes — old Marks (previous run)",cur:"Old Marks of Valor (278 on 13 Dec)",when:"Still open next to the new shop (seen 13 Dec, ~2d 19h left)",seen:"2026-12-13",
   best:["10K Enhancement XP × 10 — 1 Mark each","Amadeus widgets (S1 widget chest, 10) × 16 → Lv 6 → 7 (160) — his shards only come from VIP","Triton widgets (S6 widget chest, 18) × 6 with the rest (108) — top up from the Alliance Championship shop (S6 widget chest, 850)","Yang widgets (S6, 18) — later","Spend all 278 before it closes: 16 × S1 widget chest (160) + 6 × S6 widget chest (108) + 10 × 10K XP (10) = 278"],
   skip:["Ava shards (10) — Ava is already 4★","Triton / Yang shards — both at their star target","General shards (12) when a season chest has your hero cheaper"],
   items:[["Ava shard",10,370],["General Mythic shard",12,100],["S6 shard chest",9,500],["S6 widget chest",18,300],["S5 shard chest",8,500],["S5 widget chest",16,300],["S4 shard chest",7,500],["S4 widget chest",14,300],["S3 shard chest",6,500],["S3 widget chest",12,300],["S2 shard chest",5,500],["S2 widget chest",10,300],["S1 shard chest",5,550],["S1 widget chest",10,300],["Epic shard (purple)",3,550],["10K Enhancement XP",1,10]],
   note:"Each chest gives 1 shard or 1 widget of your choice from that season (see Seasons below)."},
  {n:"A Hero's Witness (Marks of Valor)",cur:"A$ / gems",when:"With Hall of Heroes (ends ~16 Dec)",seen:"2026-12-13",
   best:["Use Gems: 1 Mark for 150 gems, up to 100 (check the price stays 150)","Common pack A$7.99 (3,060%, 1 a day) — 120 Marks = 12 Luna shards + 2,500 gems; only if the month's budget has room after the Charm card"],
   skip:["Uncommon to Mythic packs — under 3,000%"],
   items:[["Marks with gems",150,"100"],["Common: 2,500 gems · 120 Marks · 4 + 4 books · 5× 5K XP · 25× 100 VIP","A$7.99","3,060% · 1 a day"],["Uncommon: 5,000 gems · 200 Marks · 7 + 7 books · 10× 5K XP · 40× 100 VIP","A$14.99","2,570%"],["Rare: 10K gems · 400 Marks · 12 + 12 books · 20× 5K XP · 60× 100 VIP","A$30.99","2,490%"],["Epic: 25K gems · 1,000 Marks · 30 + 30 books · 50× 5K XP · 12× 1K VIP","A$79.99","2,470%"],["Mythic: 50K gems · 2,000 Marks · 50 + 50 books · 100× 5K XP · 20× 1K VIP","A$159.99","2,410%"]],
   note:"Free daily chest too. The two book types are not confirmed."},
  {n:"Arena Shop",cur:"Arena coins",when:"Refreshes weekly",seen:"2026-12-08",
   best:["Custom Mythic Hero Gear chest (12,000) — every week, your #1 blocker","Lucky Hero Gear chest × 2 (3,750) — chance of Mythic","General Mythic shards (2,500) → Ava with what's left"],
   skip:["Mithril — 10,000 for 1 (only if Mithril becomes the blocker)","Forgehammers — 1,625–2,500 for 1","Skill books, pet items, Epic / Rare shards"],
   items:[["Pet medallion (−35%, featured row)",1560,1],["Mithril (−35%, featured row — price worked out, sold out)",6500,1],["Lucky Hero Gear chest (−35%, featured row — price worked out, sold out)",2440,1],["Custom Mythic Hero Gear chest (featured row — not every week)",12000,1],["Lucky Hero Gear chest",3750,2],["Forgehammer",2500,5],["Hero shard (featured hero)",2000,5],["General Mythic shard",2500,3],["Mithril",10000,3],["Growth manual",240,30],["Nutrient potion",1200,5],["Pet medallion",2400,2],["Advanced taming mark?",4800,1],["Epic general shard",500,5],["Rare general shard",250,10],["Mythic Conquest / Expedition book",1000,10],["Epic Conquest / Expedition book",500,10],["Rare Conquest / Expedition book",150,10],["5K Enhancement XP",150,200]]},
  {n:"Trial Shop",cur:"Trial crystals",when:"Refreshes weekly",seen:"2026-12-08",
   best:["Mithril × 1 (2,500) — cheapest Mithril anywhere","Lucky Hero Gear chests (250, 20) — chance of Mythic, 15× cheaper than Arena","General Mythic shards (500, 10) — cheapest shards anywhere → Ava","Charm Designs (250, 40) — cheapest Designs"],
   skip:["Speedups, Guides unless Designs are covered"],
   items:[["Mithril",2500,1],["General Mythic shard",500,10],["100 Enhancement XP",50,30],["Lucky Hero Gear chest",250,2],["Mythic General Decoration Component",1000,10],["Charm Design",250,40],["Charm Guide",250,40],["Truegold Dust",50,400],["Gov gear gold chest (random)",500,20],["1 h speedup",300,200]],
   note:"Best shop overall — check it every week."},
  {n:"Swordland Shop",cur:"Swordland coins",when:"Refreshes weekly, Monday 10 am (Dom, 16 Dec)",seen:"2026-12-08",
   best:["Gilded Threads × 50 (100 each) — your gov gear blocker","Charm Guides × 25 (500 each) once Designs are maxed","Gen 8 shards — Luna, Diego, Liz (2,500, 6 each): count for the Hero Ascension Fund; hold them for KvK Prep Day 2","Satin (1 each) with spare coins"],
   skip:["General shards (Trial is 500)","Speedups, Vision, Satin (you have plenty)"],
   items:[["Hero shard — Luna (Gen 8, from Dec 2026)",2500,6],["Hero shard — Diego (Gen 8)",2500,6],["Hero shard — Liz (Gen 8)",2500,6],["General Mythic shard",2500,6],["100 Enhancement XP",250,40],["Forgehammer",1250,20],["Satin",1,5000],["Gilded Threads",100,50],["Artisan's Vision",500,30],["Charm Design",500,50],["Charm Guide",500,25],["1 h speedups (4 kinds)",250,50],["5K Enhancement XP",75,200]]},
  {n:"Tidal Shop",cur:"Tidal coins (from Tri-Alliance Clash)",when:"Refreshes every 14 days",seen:"2026-12-08",
   best:["Gilded Threads × 25 (100 each)","Satin (1 each)"],
   skip:["General shards (Trial is 500)","Designs (Trial is 250)","Hammers, speedups, pet items"],
   items:[["Advanced taming mark?",3000,2],["Growth manual",150,30],["Nutrient potion",750,5],["Pet medallion",1500,2],["General Mythic shard",2500,3],["100 Enhancement XP",250,20],["Forgehammer",1250,10],["Satin",1,2500],["Gilded Threads",100,25],["Artisan's Vision",500,15],["Charm Design",500,20],["Charm Guide",500,10],["1 h speedups (4 kinds)",250,20]]},
  {n:"Alliance Championship Shop",cur:"Championship coins",when:"Refreshes weekly",seen:"2026-12-08",
   best:["Gilded Threads × 100 (100 each) — the biggest Threads limit","Gov gear gold chest (1,000, 1)","Satin (1 each)"],
   skip:["General shards (Trial is 500)","Hero shards unless it's a hero you use","Speedups, pet items, books"],
   items:[["Gov gear gold chest (featured)",1000,1],["Master emblem? (blue book, featured)",15,250],["Gilded Threads",100,100],["Satin",1,10000],["Hero shard (pirate hero)",2000,10],["Blue crystal (?)",1500,15],["Master emblem? (blue book)",15,1000],["Artisan's Vision",500,5],["Growth manual",150,30],["Pet medallion",1500,2],["1 h speedup",400,5],["Advanced taming mark?",3000,1],["Mythic Expedition book",500,10],["General Mythic shard",2500,2]],
   note:"Threads every week: AC 100 + Swordland 50 + Tidal 25 (every 2 weeks)."},
  {n:"KvK Shop (Kingdom of Power)",cur:"KvK gold medals (+ silver for Exclusive items)",when:"Refreshes weekly",seen:"2026-12-08",
   best:["Truegold (2 each, 10) — very cheap, buy all","Charm Designs / Guides (6 each)","Mythic Conquest + Expedition books (6 each, 50) only with spare medals"],
   skip:["7-day decorations (city skin, frame) unless you like them","5 min speedups"],
   items:[["Exclusive (silver): 7-day frame",30,1],["Exclusive (silver): Truegold",2,50],["Exclusive: General shard",25,3],["7-day city skin",150,1],["5 min troop speedup",2,100],["7-day nameplate",30,1],["Truegold",2,10],["Artisan's Vision",6,5],["Charm Design",6,1],["Charm Guide",6,5],["Mythic Expedition book",6,50],["Mythic Conquest book",6,50],["1 h speedup",5,3]],
   note:"Exclusive (silver) items need silver KvK medals — Truegold 50 at 2 each is the best deal in the shop."},
  {n:"Alliance Shop — daily",cur:"Alliance coins (you had 882,902)",when:"Refreshes daily · Wilson gives −10%",seen:"2026-12-08",
   best:["Epic hero shards when on sale (−10% or better) — check if it's a hero you use","10 × 100 V-tokens (330, −50%)","1 h speedups at −50% (13,000)"],
   skip:["Relocation / teleport items unless you're moving","Building skins","5 min speedups"],
   items:[["1 h learning speedup (−10%)",23400,1],["Building skin? (−50%)",20000,1],["10 × 100 V-tokens (−50%)",330,5],["Alliance teleport (−50%)",33330,1],["Random teleport (−50%)",16500,1],["5 min learning speedup (−10%)",1980,4],["1 h building speedup (−50%)",13000,1],["Epic hero shard (−10%)",29700,2],["Alliance teleport (−80%)",13330,1],["Advanced teleport (−50%)",65000,1],["Alliance teleport (−10%)",60300,1],["5 min troop speedup (−10%)",1980,4]],
   note:"Items and discounts change every day — only buy at −50% or more, and only things you'd use. Never shields."},
  {n:"Alliance Shop — weekly",cur:"Alliance coins",when:"Refreshes weekly · Wilson gives −10%",seen:"2026-12-08",
   best:["Pet food ×1,000 bags (13,330, −80%, 15) — cheap pet food","Pet chest (20,000, −80%, 10) — mixed pet items","Epic hero shards (6,600, −80%, 2) if you use the hero","10 × 100 V-tokens (330, −50%, 5)"],
   skip:["Building skin, name tag, troop reassignment unless needed","100,000 scroll unless you know what it is"],
   items:[["1,000 pet food (−80%)",13330,15],["Pet chest (−80%)",20000,10],["Scroll (?) (−80%)",100000,1],["Epic hero shard (−80%)",6600,2],["Building skin? (−50%)",6500,1],["Name change tag (−50%)",6500,1],["10 × 100 V-tokens (−50%)",330,5],["Troop transfer? (−80%)",5200,1]],
   note:"With 880K+ alliance coins, buy the −80% pet items every week. Never shields."},
  {n:"Fishing Tournament",cur:"Fishing Tokens / Points",when:"~3 days (ends ~29 Oct; Sunken Treasure Hunt ~30 Oct)",seen:"2026-10-27",
   best:["Dreamweaver's Tide collection (108/150) → Squads' Attack +2% PERMANENT — top priority","Never let bait sit at 10 (refills 1 every 3 h) — fish ~3 times a day","Use Treasure Charts on Ocean Prospector — better fish and Ocean Chests","Daily Drill: 1,500 + 2,000 points · Season missions: 10K–50K points for chests","Spend all Fishing Tokens on Sunken Treasure Hunt before it ends (1% 5 General shards, 3% hammer, 13% Mythic manual)"],
   skip:["Fishing Pro Set (A$1.49, 2,600%) — under 3,000%","Fishing Pro / Master passes unless budget allows — event ends before 1 Nov"],
   items:[["Fishing Pro pass — +10% tokens/points, 50 Truegold, 5 hammers, 2 General shards, keys, charts","A$7.99","3,000%"],["Fishing Master pass — +20% tokens/points, 75 Truegold, promotion items, charts","A$14.99","4,000%"],["Fishing Pro Set — 500 gems, chart, shell, items","A$1.49","2,600%"],["Sunken Treasure Hunt — 1 hunt",1500,"tokens"],["Sunken Treasure Hunt — 10 hunts",15000,"tokens"]],
   note:"Bait: start 5, +1 every 3 h, max 10. Power Cast multiplies points but uses that many baits. Vouchers add +0.5× each. Every 10 unused tokens → 10K resources at the end. Unused special items carry to the next session."},
  {n:"Theater Shop (Fantasy Theater)",cur:"Fantasy Tokens (you had 810 on 11 Nov)",when:"Fantasy Theater · shop open until 17 Nov 00:00 UTC (10 am Brisbane) — one day after the missions end",seen:"2026-11-11",
   best:["Mythic Gear chest? (red/gold chest, 1) — your #1 blocker: 3 at 1,000, then 8 at 1,500, then 10 at 1,800","Mithril? (blue-white crystal, 1) — 6 at 500, then 15 at 750 (you're short of Mithril for the Archer Helm imbue)","Truegold × 36 — 15 at 200 if Truegold is short","Universal Master Emblems × 4 (120, 25) — 30 tokens each; Masters are your C grade, Cassia 40→50 needs 160. Buy if the Mythic chest is out of reach","Last day: dump leftover tokens on 5 min training speedups (10 each) — unused tokens only become Lv 1 resource chests"],
   skip:["1 h speedups (general × 30, training × 36) — 200–360 each, poor value next to the chests","Books × 250, red bottle × 4 (guess: Elite Spices) unless they become a blocker","Hammers × 12 — only after the chests and Mithril"],
   items:[["Truegold × 36 (cheapest tier · orange)",200,15],["Mithril? × 1 (cheapest tier)",500,6],["Custom Mythic Hero Gear chest? × 1 (cheapest tier)",1000,3],["Forgehammer × 12 (cheapest tier)",160,19],["Universal Master Emblem × 4 (cheapest tier)",120,25],["books × 250 (?) (cheapest tier)",120,25],["red bottle × 4 (Elite Spices?) (cheapest tier)",120,25],["1 h speedups × 30 (cheapest tier)",200,15],["1 h training speedups × 36 (cheapest tier)",200,15],
     ["Truegold × 36 (middle tier · purple)",300,38],["Mithril? × 1 (middle tier)",750,15],["Custom Mythic Hero Gear chest? × 1 (middle tier)",1500,8],["Forgehammer × 12 (middle tier)",250,45],["Universal Master Emblem × 4 (middle tier)",180,62],["books × 250 (middle tier)",180,62],["red bottle × 4 (middle tier)",180,62],["1 h speedups × 30 (middle tier)",300,38],["1 h training speedups × 36 (middle tier)",300,38],
     ["Truegold × 36 (top tier · blue)",360,50],["Mithril? × 1 (top tier)",900,20],["Custom Mythic Hero Gear chest? × 1 (top tier)",1800,10],["Forgehammer × 12 (top tier)",300,60],["Universal Master Emblem × 4 (top tier)",220,82],["books × 250 (top tier)",220,82],["red bottle × 4 (top tier)",220,82],["1 h speedups × 30 (top tier)",360,60],["1 h training speedups × 36 (top tier)",360,60],["5 min training speedups × 9",10,9999]],
   note:"Three price tiers of the same items — orange is cheapest, then purple, then blue (guess: the cheaper tier sells out first). Items marked ? weren't named on screen. Unused Fantasy Tokens turn into Lv 1 Custom Secured Resource Chests when the event ends."},
  {n:"Halloween Party",cur:"Halloween Candy",when:"7 days (27 Oct – 2 Nov 2026)",seen:"2026-10-27",
   best:["Daily: reach 300 Prankster Points → 2 General Mythic shards, 3 Forgehammers, 3 h speedup (every day!)","Candy Party Pack I is free — claim it (100 candy, 2 gold keys)","Spend candy in Coven Clash (20 per attack) — Witch hits drop Lucky Hero Gear chests (Mythic chance)","Audacious Adventure free track to level 21: General shards, Truegold, keys, chests","Surprising Symphony missions — finish them all for 20 wands, 70 Truegold, 2 General shards","Prankster King: do each day's stage (1 day each) — Power Boost, Beast Slay, Hero, Training, Hero Gear, Gather, Gov Gear"],
   skip:["Candy Party Pack II (A$7.99, 4,400%) only if you'd use the candy — 1,000 candy + 70 Truegold + 2,500 gems","Top-up Benefits — only counts spending you'd do anyway","Masquerade wands — cosmetic town skins"],
   items:[["Candy Party Pack I — 100 candy, 2 gold keys, resources","Free",""],["Candy Party Pack II — 2,500 gems, 1,000 candy, 18 custom chests, 70 Truegold, avatar frame","A$7.99","4,400%"],["Witchbane pass (Audacious Adventure, middle track)","Sparkling Star",1],["Pranksterbane pass (Audacious Adventure, top track)","Sparkling Star",1]],
   note:"Unused candy turns into resource chests at the end. Coven Clash: 0.2% Prankster Time per attack (free attacks); Witch appears 20% of the time. Mission rewards are only resources."},
  {n:"Alliance Mobilization",cur:"Alliance Points (no shop)",when:"Every 2 weeks · rewards tallied Sunday 00:00 UTC",seen:"2026-10-30",
   best:["Do your exclusive missions every day — the first one each day gives 200% Alliance Points","Custom Mission Voucher: pick a double-points mission (first each day); later voucher missions give 120%","Refresh exclusive missions you haven't accepted yet — don't abandon accepted ones (uses the attempt)","Stay in the alliance until the tally — leaving loses alliance rewards"],
   skip:["Victorious Mobilization Pack unless you want Artisan's Vision — no shards"],
   items:[["Mobilization Booster Pack — 4 vouchers, 1K gems, 4 General Mythic shards, 20 Truegold, 10 resource chests, 10 × 100 VIP?, 1 chest · 1 a day","A$2.99","4,000%"],["Victorious Mobilization Pack — 4 vouchers, 1K gems, 24 Artisan's Vision, 20 Truegold, 10 resource chests, 10 × 100 VIP?, 1 chest · 1 a day","A$2.99","4,000%"]],
   note:"No coin shop — points come from alliance members' missions. Leagues: Rookie → Junior → Senior → Elite → Legendary; top 3 (milestone level 8) move up, bottom 3 drop. Needs TC 10 and an alliance of 15+."},
  {n:"Champagne Fair",cur:"Vouchers",when:"Event, 2 days",seen:"2026-10-26",
   best:["S7 widget chest × 10 — bought 26 Oct (Ava needs 6, Wee & Woo 15)","S6 widget chest × 10 → Yang (850 each, he needs 34 for widget Lv 10)","Charm Designs × 10 (350)","Charm Guides × 10 (350)","Forgehammer × 1 with what's left (500)"],
   skip:["Mithril — 20,000 for 1","Skill books, pet items, gold, resource chests"],
   items:[["S7 widget chest (Ava / W&W / Charles)",1000,10],["S6 widget chest (Triton / Sophia / Yang)",850,10],["S5 widget chest (Long Fei / Thrud / Vivian)",700,10],["Mithril",20000,3],["Forgehammer",500,10],["Pet medallion",1000,5],["Advanced taming mark?",2000,2],["General Mythic shard",1000,10],["Artisan's Vision",350,10],["Charm Design",350,10],["Charm Guide",350,10],["Mythic Conquest skill book",200,100],["Mythic Expedition skill manual",200,100],["Nutrient potion",500,10],["Growth manual",100,50],["Pet food ×10",60,10],["100 Enhancement XP",100,20],["1,000 gold",200,150],["Resource chest",10,99999]]},
  {n:"Dragon's Caravan",cur:"Dragon Essence",when:"With the Dragon Essence event (7 days)",seen:"2026-10-19",
   best:["Focus-hero shards (20 each)","32 Charm Designs (80)","20 Truegold (40)","28 Forgehammers (200)"],
   skip:["Leftover essence is lost when it ends — spend it all"],
   items:[["28 Forgehammers",200,40],["Mithril",160,25],["100 thread spools",40,100],["20 Truegold",40,50],["Hero shard (3 heroes)",20,1075],["32 Charm Designs or Guides",80,100],["28 Lucky chests",200,100],["8–9 × 1 h speedups",40,100]],
   note:"Essence: Value Pack A$7.99 = 300 (1 a day) is the best per dollar."},
  {n:"Adventure Stall",cur:"Adventure Coins (you had 85 on 8 Dec)",when:"Waypost Sojourner, 5 days (8–13 Dec 2026, ends 00:00 UTC = 10 am Brisbane)",seen:"2026-12-08",
   best:["180 Gilded Threads (20) — covers your whole Threads gap","Custom Mythic Hero Gear chest (100) × 10 — guaranteed Mythic Gear, the hardest item to get","Mithril (40) — hard to get; 10,000 coins each in Arena","28 Charm Designs (20) — with coins left over","Truegold, General shards and Lucky chests — only if you are short (you have enough now)"],
   skip:["Forgehammers — only with leftover coins; the daily 90 for 100 beats 36 for 50","Satin (18K) — you have plenty","Speedups, pet food, pet chest, taming marks, Decoration Components (not a priority)","Coins are short (about 1,750 from the shell milestones + daily tasks) — spend only on the list above"],
   items:[["Truegold × 68 (HOT, 2 a day)",30,2],["General Mythic shard × 12 (HOT, 2 a day)",50,2],["Forgehammer × 90 (HOT, 2 a day)",100,2],["Mithril × 1",40,25],["Custom Mythic Hero Gear chest × 1",100,10],["Mythic General Decoration Component × 1",10,300],["Lucky Hero Gear chest × 36",50,30],["Forgehammer × 36",50,30],["Truegold × 18",10,50],["Artisan's Vision × 34",20,100],["Gilded Threads × 180",20,100],["Satin × 18K",20,100],["Charm Design × 28",20,100],["Charm Guide × 28",20,100],["Pet food × 5,400",20,50],["Pet chest (?) × 8",25,50],["Common taming mark × 12",100,50],["1 h speedup × 10",10,200],["1 h learning speedup × 10",10,200],["1 h training speedup × 10",10,200],["5 min speedup × 10",1,9999]],
   note:"Coins: shell milestones (50 / 200 / 500 / 1,000 / 2,000 / 3,000 / 5,000 shells → 25 / 75 / 150 / 200 / 300 / 400 / 600 coins), Daily Drill tasks (login 10, spend 350 → 15, spend 600 → 20, spend 1,000 → 30), and coin packs: Free (5 coins, daily — claim it), Ordinary 1 A$1.49 = 20 coins (3,600%), Ordinary 2 A$2.99 = 40 (3,600%), Ordinary 3 A$7.99 = 80 (3,300%), Uncommon A$14.99 = 120 (3,000%); Rare / Epic / Mythic are under 3,000% — skip. Daily Drill also pays for spending 50 / 150 coins (1 / 2 General shards) — so spend some coins every day. Waypost Sojourner pass (Minstrel Legends, 4,500%) bought 8 Dec: 150 gems a level, shells, keys, Lucky chests, General shards; after 4,500 points every 500 more = an extra supply chest."},
  {n:"Weekly Benefits Card — Mythic",cur:"A$14.99 each (shows US$9.99)",when:"Weekly (7 days), up to 5 cards",seen:"2026-12-08",
   best:["Governor Charm — 150 Designs + 150 Guides (best Designs per A$: 10)"],
   skip:["Governor Gear — its 90 gold chests are random, Threads not guaranteed","Hero Gear — hammers aren't the blocker","Pet, Building"],
   items:[["Pet — 22.5K food, 40 chests (+5K food)","A$14.99","4,100%"],["Governor Charm — 150 Designs, 150 Guides (+6 chests)","A$14.99","6,500%"],["Governor Gear — 90 gold chests, 100 Vision (+4, 10, 2)","A$14.99","7,500%"],["Hero Gear — 90 hammers, 120 Lucky chests (+3, 4)","A$14.99","7,500%"],["Building — 200 × 1 h, 100K gold (+7 × 1 h)","A$14.99","3,500%"]],
   note:"Every card also gives 5,000 gems, 40 × 100 V-tokens and 63 chests."},
  {n:"Weekly Benefits Card — Epic",cur:"A$7.99 (shows US$4.99)",when:"Weekly (7 days), choose one",seen:"2026-12-08",
   best:["Charm — 60 Designs + 60 Guides (Mythic tier is better value)"],skip:["Pet, Building"],
   items:[["Pet — 9,000 food, 16 chests (+5,000)","A$7.99","3,700%"],["Charm — 60 Designs + 60 Guides (+6 chests)","A$7.99","6,000%"],["Gov Gear — 35 gold chests + 40 Vision (+4, 10, 2)","A$7.99","7,000%"],["Hero Gear — 36 hammers + 48 Lucky chests (+3, 4)","A$7.99","7,200%"],["Building — 80 × 1 h + 40K gold (+7 × 1 h)","A$7.99","3,000%"]],
   note:"Every card also gives 2,500 gems, 25 × 100 V-tokens and 25 chests."},
  {n:"Exclusive Gear Packs (widgets)",cur:"A$",when:"With the Exclusive Gear Fund",seen:"2026-10-26",
   best:["Mortar (Wee & Woo) — 15 widgets = widget Lv 2 → 3","Chameleos (Ava) — 15 widgets = Lv 5 → 6 + 9 toward 7"],
   skip:["Justice Fist (Charles) — free-shards-only hero","Higher tiers (A$14.99 +) unless you really need more"],
   items:[["Justice Fist — Charles, 15 widgets","A$7.99","3,000%"],["Chameleos — Ava, 15 widgets","A$7.99","3,000%"],["Mortar — Wee & Woo, 15 widgets","A$7.99","3,000%"]],
   note:"Only paid source of S7 widgets until S8. After each A$7.99 pack the next tier is A$14.99, then 30.99 … (contents not confirmed)."},
  {n:"Exclusive Gear Fund",cur:"Fund points",when:"~14 days",seen:"2026-10-26",
   best:["Reach level 14 — paid track already bought","Levels 7–14: 154K gems, 204 hammers, 228 Lucky Hero Gear chests, 504 gov gear chests"],skip:[],
   items:[],note:"Lucky chests are your best free Mythic Gear chance — tell me how many Mythic you get."},
  {n:"Truegold Myth",cur:"A$14.99",when:"7 days",seen:"2026-10-26",
   best:["Best Truegold Dust per A$ seen (~29) — only if T11 is the push"],skip:["Doesn't help Mythic, Threads or Designs"],
   items:[["5,000 gems, 350 dust, 30K gold, 160 chests + daily track (30 dust, 20K gold, 50 dust, 30K gold)","A$14.99","4,900%"]]},
  {n:"Sails Aloft (Voyage)",cur:"A$",when:"Wavebound Voyage",seen:"2026-10-21",
   best:["Common is the best hours per A$ (12.5)"],skip:["Only worth it to reach the 120 milestone (180 Designs)"],
   items:[["Common — 100 × 1 h voyage speedups, 2,500 gems","A$7.99","3,600%"],["Uncommon — 180 × 1 h, 5,000 gems","A$14.99","3,300%"],["Rare — 320 × 1 h, 10K gems","A$30.99","3,100%"]]},
  {n:"Dragon Value Pack",cur:"A$7.99",when:"Dragon Essence event, 1 a day",seen:"2026-10-19",
   best:["300 essence + 2,500 gems — best essence per A$"],skip:["Bigger Dragon packs (~25 essence per A$)"],items:[["Value — 300 essence, 2,500 gems","A$7.99","3,630%"]]},
  {n:"Path of Honor (Hero Rally paid track)",cur:"A$14.99",when:"Hero Rally (~14 days), 31 levels × 90 points",seen:"2026-12-08",
   best:["Choose General shards or the rally hero (Charles in Oct, Liz in Dec) — bought 8 Dec, 40 Liz shards picked (they count for the Hero Ascension Fund)","4,800 gems + 140 Truegold + 12 keys make it good value overall — November maybe"],
   skip:["Not worth it just for Charles","Free track has no shards — resources, XP, Epic books"],
   items:[["Choose: 40 General Mythic shards OR 40 shards of the rally hero (Liz in Dec)","A$14.99","3,343%"],["4,800 gems · 140 Truegold · 12 + 12 Mythic skill books · 16 × 3 h speedups · 12 keys · 30 × 10 stamina","",""]]},
  {n:"VIP Shop",cur:"Gems (you had 207,341 on 8 Dec)",when:"Refreshes weekly",seen:"2026-12-08",
   best:["Nothing urgent — the General Mythic shard and Forgehammers unlock at VIP 10 / 11","Cheap resources (10K food / wood for 2 gems) only if you run short"],
   skip:["Troop items at 10,000 gems","Skins, speedups, books — save gems for Hero Roulette"],
   items:[["10K food (−60%)",2,200],["10K wood (−60%)",2,200],["10K stone (−60%)",10,200],["10K iron (−60%)",40,200],["Pet food ×10 (−67%)",100,5],["City skin? (−50%)",2000,2],["Rare Conquest book",75,20],["Rare Expedition book",75,20],["Rare general shard",250,20],["5K Hero XP",90,20],["5 min speedup",40,50],["Epic general shard",500,10],["Epic Conquest book",250,10],["Epic Expedition book",250,10],["10K Hero XP",150,10],["1 h speedup",500,20],["100 Enhancement XP",250,5],["3 h speedup",1500,5],["Mythic Conquest book",500,5],["Mythic Expedition book",500,5],["Blue bag (?)",750,10],["Troop item (?)",10000,5],["Troop item 2 (?)",10000,5],["8 h speedup (VIP 10)","locked",""],["General Mythic shard (VIP 10)","locked",""],["Forgehammer (VIP 11)","locked",""],["Troop items (VIP 11 / 12)","locked",""]],
   note:"All prices in gems. Your VIP level is under 10, so the best items are locked."},
  {n:"Mystery Shop",cur:"Mystery coins (you had 950 on 8 Dec)",when:"Free refresh; next to the Nomadic Merchant",seen:"2026-12-08",
   best:["10 Forgehammers (2,500) only if hammers become short"],
   skip:["S8 chests until you know which heroes they hold","Taming marks, troop items"],
   items:[["S8 chest ×5 (?)",2500,1],["Forgehammer ×10",2500,1],["S8 chest ×2 (−20%)",800,1],["50K Hero XP (−20%)",400,1],["Common taming mark ×2",2500,1],["S8 chest ×2 (−20%)",800,1],["Common taming mark ×2 (−20%)",2000,1],["Troop item ×5 (−20%, ?)",1200,1],["Troop item ×5 (?)",1500,1]],
   note:"One of each per refresh. S8 = Season 8 (Gen 8 heroes?) — not confirmed."},
  {n:"Gem Shop",cur:"Gems",when:"Always open, no limits",seen:"2026-12-08",
   best:[],skip:["Everything — save gems for Hero Roulette"],
   items:[["1 h speedup",800,"no limit"],["Pet food ×10",300,"no limit"],["1K Hero XP",30,"no limit"],["Gold key",1500,"no limit"],["Silver key",500,"no limit"],["Rare Conquest book",150,"no limit"],["Epic Conquest book",500,"no limit"],["Rare Expedition book",150,"no limit"],["Epic Expedition book",500,"no limit"],["Rune stone (?)",500,"no limit"],["Gold medal (?)",1000,"no limit"],["Horn (?)",400,"no limit"],["Skin / teleport (?)",4000,"no limit"],["Troop item (?)",400,"no limit"],["Troop item 2 (?)",2000,"no limit"]],
   note:"Gold keys at 1,500 gems are the only thing close to useful."},
  {n:"Kingdom Waystation",cur:"A$",when:"Event, 24 days (ends ~1 Jan 2027)",seen:"2026-12-08",
   best:["Kingdom Special Pack A$30.99 = 1,999 Stars + 20 General shards — already bought this round"],
   skip:["4,999 Stars A$79.99 and 9,999 Stars A$159.99 — big, and Stars buy the same packs as cash"],
   items:[["Kingdom Special Pack — 1,999 Stars + 20 General shards","A$30.99","bought"],["4,999 Stars","A$79.99","1"],["9,999 Stars","A$159.99","1"]],
   note:"Packs here can't be bought with Stars and don't count for top-up events."},
  {n:"Hero Ascension Fund",cur:"A$14.99 (shows US$9.99, 5,000 VIP)",when:"Deals tab, to 3 Jan 2027 (Kingshot calendar)",seen:"2026-12-08",
   best:["BOUGHT 15 Dec (December budget). On KvK Prep Day 2 (Tue 29 Dec): use the General shards (Luna), Liz's and Diego's first-run shards → claim the Fund gems → spin Roulette (120, then extras) → use the new Diego shards → claim Lv 8–9 gems → spin more. Estimate ~1,110 points = Lv 9; the gems help Diego reach 4★ (465).","1 point per shard used to star up a Gen 8 hero — General shards count too (tested 12 Dec). Lv 2 = 20, 3 = 50, 4 = 100, 5 = 200, 6 = 400, 7 = 600, 8 = 800, 9 = 1,000, 10 = 1,300, 11 = 1,600, 12 = 2,000, 13 = 2,500, 14 = 3,000.","At Lv 5 it gives 90 Guides + 90 Designs — worse than the Mythic Charm weekly card (150 + 150 for the same A$14.99). At Lv 7 it gives 180 + 180, 84 hammers, 60 Lucky, 20 General shards and 35K gems — better.","Full track (Lv 14, 3,000 shards): 630 Guides, 630 Designs, 240 hammers, 288 Lucky, 90 chests (?), 20 General shards, 135K gems"],
   skip:[],
   items:[["Lv 1: 5,000 gems · 20 General shards · 4× 1K VIP","Sparkling Star",1],["Lv 2: 1,000 gems · 24 Lucky · 30 Guides","Sparkling Star",1],["Lv 3: 1,500 gems · 24× 100 XP · 30 Designs","Sparkling Star",1],["Lv 4: 2,500 gems · 36 Forgehammers · 60 Guides","Sparkling Star",1],["Lv 5: 5,000 gems · 36 Lucky · 60 Designs","Sparkling Star",1],["Lv 6: 10K gems · 48× 100 XP · 90 Guides","Sparkling Star",1],["Lv 7: 10K gems · 48 Forgehammers · 90 Designs","Sparkling Star",1],["Lv 8: 10K gems · 60 Lucky · 120 Guides","Sparkling Star",1],["Lv 9: 10K gems · 60× 100 XP · 120 Designs","Sparkling Star",1],["Lv 10: 12.5K gems · 72 Forgehammers · 150 Guides","Sparkling Star",1],["Lv 11: 12.5K gems · 72 Lucky · 150 Designs","Sparkling Star",1],["Lv 12: 15K gems · 84× 100 XP · 180 Guides","Sparkling Star",1],["Lv 13: 20K gems · 84 Forgehammers · 180 Designs","Sparkling Star",1],["Lv 14: 20K gems · 96 Lucky · 90 chests (?)","Sparkling Star",1],["Free track: 400–8,000 gems a level","Free",1]],
   note:"Paid track is called Sparkling Star; Lv 14 is the top. One go only. Unclaimed rewards come by mail at the end."},
  {n:"Imperial Consortium — Gov Gear & Charms",cur:"A$",when:"Deals, same event as the Truegold ladder (swap button on tier 1); seen 13 Dec, ~1d 16h left",seen:"2026-12-13",
   best:["Tiers 1–3 (A$13.97 in total): 392 Gilded Threads + 54 Vision + 40 gov gear chests — about 28 Threads per A$; Threads are never sold for cash elsewhere. Permanent (gov gear), so it fits your rule"],
   skip:["Tier 4 and up for Designs — 45 Designs for A$14.99 is far worse than the Mythic Charm card (150 for A$14.99)","Satin — you have plenty"],
   items:[["Tier 1: 500 gems · 6 Vision · 5 gov gear chests · 5× 100 VIP — free: 14 Threads + 1,400 Satin; 42 Threads + 4,200 Satin","A$1.49",1],["Tier 2: 1,500 gems · 18 Vision · 15 chests · 15× 100 VIP — free: 42 + 4,200; 84 Threads + 8,400 Satin","A$4.49",1],["Tier 3: 2,500 gems · 30 Vision · 20 chests · 25× 100 VIP — free: 70 + 7,000; 140 Threads + 14K Satin","A$7.99",1],["Tier 4: 5,000 gems · 60 Vision · 40 chests · 40× 100 VIP — free: 120 Threads + 12K Satin; 45 Designs + 45 Guides","A$14.99",1],["Tier 5: 10K gems · 120 Vision · 80 chests · 60× 100 VIP — free: 200 Threads + 20K Satin; 90 Designs + 90 Guides","A$30.99",1],["Tier 6: 15K gems · 180 Vision · 120 chests · 8× 1K VIP — free: 270 Threads + 27K Satin; 121 Designs + 121 Guides","A$46.99",1],["Tier 7: 25K gems · 250 Vision · 160 chests · 12× 1K VIP — free: 420 Threads + 42K Satin; 180 Designs + 180 Guides","A$79.99",1],["Tier 8: 37.5K gems · 375 Vision · 240 chests · 16× 1K VIP — free: 525 Threads + 52.5K Satin; 225 Designs + 225 Guides","A$119.99",1],["Tier 9: 50K gems · 60 orange house-puzzle pieces (decoration components?) · 100× 1h · 20× 1K VIP (other option: 40 pieces + 200× 1h) — free: 700 Threads + 70K Satin; 250 Designs + 250 Guides","A$159.99",1]],
   note:"Each paid tier unlocks the two free rows under it; tiers unlock in order. Vision = rolled orange scroll; chests = gold gov gear chests (random Threads/Satin/Vision). You can buy from only one ladder (swap button on tier 1) — confirmed by Dom 14 Dec; he picked this one (tiers 1–3)."},
  {n:"Winter Gift Shop (Winter of Plenty)",cur:"Winter coins (candy-cane coin)",when:"22–29 Dec 2026, ends about 10 am 30 Dec (seen 22 Dec, 7d 18h left)",seen:"2026-12-22",
   best:["Lucky Hero Gear chests — 18 coins, 30 a day: a chance at Mythic Gear (your slowest material) every day","Mithril — 750 coins, limit 60: hard to get anywhere else","Charm Designs then Guides — 12 coins each, limit 1,600 each"],
   skip:["Santa decoration (45,000) and Santa frame (500) — looks only","Speedups — you have plenty"],
   items:[["Lucky Hero Gear chest (HOT)","18",30],["Santa decoration","45,000",1],["Purple item (not identified)","1,500",1],["Santa avatar frame","500",1],["Gold nugget (probably Truegold — not confirmed)","11",2000],["Mithril (blue crystal)","750",60],["Gov gear materials chest (random Satin/Threads/Vision)","28",720],["Artisan's Vision (orange scroll)","11",1800],["Charm Design","12",1600],["Charm Guide","12",1600],["1h speedup","13",1400],["1h training speedup","16",9999],["Top row (icons cut off — send a screenshot)","100 / 28 / 28","100 / 720 / 720"],["Bottom row: General Mythic shard, chest, Forgehammer (prices not seen)","?",0]],
   note:"Coins come from Winter Wishes (Precious Wish and path rewards) and the event's daily missions. Dom had 900 on 22 Dec. Buy the 30 Lucky chests every day first."},
  {n:"Winter Carol Pack 1",cur:"A$",when:"Daily during Winter of Plenty (seen 22 Dec)",seen:"2026-12-22",
   best:[],skip:["Mostly gems, VIP and resources — not permanent upgrades"],
   items:[["3,900%: 500 gems · 15 Wish Boxes · 5× 100 VIP · 100× 10K bread · 100× 10K wood (+500 event points)","A$1.49",1]],note:"Daily limit 1."},
  {n:"Holiday Greetings (Winter of Plenty)",cur:"A$",when:"One buy, claim a gift each day (seen 22 Dec, 6d 18h left)",seen:"2026-12-22",
   best:["7,300% for A$1.49 — Forgehammer, General Mythic shards and Wish Boxes over 4+ days (Dom bought it 22 Dec)"],skip:[],
   items:[["7,300%: Day 1 5 (free, claimed) + 10 Wish Boxes · Day 2 Forgehammer + 2× 3h speedup · Day 3 2 General Mythic shards · Day 4 + (not seen)","A$1.49",1]],
   note:"Hold the shards and hammer for KvK Prep (Day 2 shards, Day 5 hammers)."},
  {n:"Master's Collection",cur:"A$",when:"Deals, about 1 day (seen 24 Dec, ~18h left)",
   note:"One buy per tier; pick one prize. Apprentice's Work tier A$7.99 4,148%: Exquisite 65 Guides + 30 Designs, Sublime 30 Guides + 65 Designs, Classic 48 + 48. Every prize also has 1.3M bread, 1.3M wood, 240K stone, 60K iron, 25 × 100 VIP points and Alliance Gift I (a gift for every alliance member). That's the whole pack: the three chests are the three prizes (Dom, 24 Dec).",
   best:["Sublime (65 Designs) — Designs are the charm limit; 4,148% passes the 3,000% rule"],
   skip:["Exquisite — Guides aren't short"],
   items:[["Apprentice's Work (pick Exquisite / Sublime / Classic)","A$7.99","4,148%"]]},
  {n:"Custom Arms Set",cur:"A$",when:"Deals, about 4 days (seen 24 Dec)",
   note:"Pick 3 slots (same item allowed). Per slot, small/medium/large: 100 Enhancement XP ×22/44/88, Lucky Hero Gear chests ×12/24/48, Forgehammers ×12/24/48. Prices as the Custom Pet Chest (A$7.99 / 14.99 / 30.99). No % shown.",
   skip:["Whole pack — Lucky chests are only ~1–1.5% Mythic (36 chests ≈ 0.5 Mythic); hammers and XP come from free shops"],
   items:[["Small: 3 picks of 22 XP / 12 Lucky chests / 12 Forgehammers","A$7.99",1],["Medium: 3 picks of 44 / 24 / 24","A$14.99",1],["Large: 3 picks of 88 / 48 / 48","A$30.99",1]]},
  {n:"Custom Pet Chest",cur:"A$",when:"Deals, about 4 days (seen 24 Dec, ends ~28 Dec)",
   note:"Pick 3 slots; all 3 can be the same item. Per slot: Pet food, Pet Advancement custom chests (each opens as 7 manuals, 2 potions or 1 medallion), Common or Advanced Taming Marks. Fixed extras: a chest, keys and VIP points. No % shown.",
   best:["Common A$7.99 with 3 × 6 Pet Advancement chests = 18 medallions (A$0.44 each) — the only cash source of medallions seen so far (Dom bought it 24 Dec)"],
   skip:["Pet food and taming marks — not a blocker","Rare A$30.99 unless the budget allows (same value per medallion)"],
   items:[["Common: 3 picks of 6 Pet chests / 5,000 food / 16 Common marks / 2 Advanced marks (+2,000, 1 key, 25×100 VIP)","A$7.99",1],["Uncommon: 3 picks of 12 Pet chests / 10,000 food / 32 / 4 (+4,000, 2 keys, 40×100 VIP)","A$14.99",1],["Rare: 3 picks of 24 Pet chests (+8,000, 4 keys, 60×100 VIP)","A$30.99",1]]},
  {n:"Treasure Trio",cur:"A$",when:"Deals, about 1 day (seen 17 Dec, ~23h 33m left)",seen:"2026-12-17",
   best:[],
   skip:["All three this time — the Mythic Charm card gives 150 Designs + 150 Guides + 5,000 gems for A$14.99 (about A$0.10 per Design), cheaper than every Trio pack (A$0.18 / 0.13 / 0.11 per Design)","Only one of the three can be bought per event"],
   items:[["Green (4,220%): 2,500 gems · 44 Charm Guides · 44 Charm Designs · 25× 100 VIP · 10K food… (rest of the list not seen)","A$7.99",1],["Purple (5,180%): 5,000 gems · 112 Guides · 112 Designs · 50× 100 VIP · 1,000× 10K food · 10K wood… (rest not seen)","A$14.99",1],["Gold (6,300%): 10,000 gems · 280 Guides · 280 Designs · 10× 1K VIP · 200× 100K food · 200× 100K wood · 100K stone… (rest not seen)","A$30.99",1]],
   note:"Pick one pack per event. Has a Swap Item button (some items can be changed — not checked). If it comes back at the start of a month with budget room, the Gold pack is close to the Charm card's value (A$0.11 vs 0.10 per Design)."},
  {n:"Imperial Consortium",cur:"A$",when:"Deals, about 2 days (seen 13 Dec, ~1d 23h left)",seen:"2026-12-13",
   best:[],
   skip:["Only one ladder can be bought (swap on tier 1) — Dom took the Gov Gear & Charms one in Dec 2026","All tiers — mostly gems, Truegold and speedups; Truegold is ~8–9 per A$ here vs ~16 per A$ on the Intel Monthly Card, and Lucky chests ~4 per A$ vs 8 on the Mythic Hero Gear card"],
   items:[["Tier 1: 500 gems · 14 Truegold · 4× 1h · 5× 100 VIP — unlocks free: 3 Forgehammers + 2× 1h; 7 Lucky chests + 2 ×100 plates (?)","A$1.49",1],["Tier 2: 1,500 gems · 42 Truegold · 12× 1h · 15× 100 VIP — free: 6 Forgehammers + 5× 1h; 21 Lucky + 5 plates (?)","A$4.49",1],["Tier 3: 2,500 gems · 60 Truegold · 20× 1h · 25× 100 VIP — free: 10 Forgehammers + 8× 1h; 30 Lucky + 8 plates (?)","A$7.99",1],["Tier 4: 5,000 gems · 120 Truegold · 40× 1h · 40× 100 VIP — free: 20 Forgehammers + 12× 1h; 60 Lucky + 12 plates (?)","A$14.99",1],["Tier 5: 10K gems · 240 Truegold · 80× 1h · 60× 100 VIP — free: 30 Forgehammers + 20× 1h; 90 Lucky + 20 plates (?)","A$30.99",1],["Tier 6: 15K gems · 360 Truegold · 120× 1h · 8× 1K VIP — free: 40 Forgehammers + 27× 1h; 121 Lucky + 27 plates (?)","A$46.99",1],["Tier 7: 25K gems · 480 Truegold · 160× 1h · 12× 1K VIP — free: 60 Forgehammers + 40× 1h; 180 Lucky + 40 plates (?)","A$79.99",1],["Tier 8: 37.5K gems · 720 Truegold · 240× 1h · 16× 1K VIP — free: 75 Forgehammers + 50× 1h; 225 Lucky + 50 plates (?)","A$119.99",1],["Tier 9: 50K gems · 60 orange house-puzzle pieces (decoration components? — same as the Gov Gear ladder's tier 9) · 100× 1h · 20× 1K VIP (other option: 40 + 200× 1h) — free: 200 Truegold + 80× 1h; 200 Lucky + 60 plates (?)","A$159.99",1]],
   note:"Ladder of 9 paid tiers (A$1.49–159.99); each unlocks the two free rows under it. Tier 9 showed two options at the same price. Purple '100' plate is not confirmed (maybe 100 Hero Gear XP)."},
  {n:"Frontier Encounter",cur:"A$",when:"Deals tab, 12 days (to ~20 Dec)",seen:"2026-12-08",
   best:[],
   skip:["Adventurer A$7.99 (4,800%) and Wilderness Ranger A$30.99 (5,100%) — gems, speedups and items that aren't your blockers"],
   items:[["Adventurer: 2,500 gems · 24 red potions (masters) · 520 blue books · 10 blue bags · 20 blue crystals","A$7.99",1],["Wilderness Ranger: 10K gems · 96 red potions (masters) · 2,000 blue books · 80 blue crystals · 20× 3h speedups","A$30.99",1]],
   note:"21 levels; you're Lv 10. What the potions, books and crystals do is not confirmed."},
  {n:"Special Hero Pack",cur:"A$",when:"26 days",seen:"2026-12-08",
   best:[],skip:["All three — 1,700% is under your 3,000% rule"],
   items:[["Diego's Blade Soul: 10 Diego shards · 2,500 gems · 2,500 VIP · 200 chest (?) — bought","A$7.99",0],["Liz's Alchemy: 10 Liz shards · 2,500 gems · 2,500 VIP · 200 chest (?)","A$7.99",1],["Luna's Pride: 10 Luna shards · 2,500 gems · 2,500 VIP · 200 chest (?) — bought","A$7.99",0]],
   note:"Free 500 gems claimed."},
  {n:"Bank",cur:"Gems",when:"Deals tab — deposit locks for 24 h",seen:"2026-12-08",
   best:["Deposit the full 6,500 gems every day — you get them back plus 5% (325 gems) after 24 h. Free: about 2,275 gems a week, 9,750 a month."],
   skip:[],
   items:[["Deposit, once a day (back after 24 h)",6500,1],["Get back: deposit + 5%","6,825 gems",1]],
   note:"Max deposit is 6,500 gems (told by Dom, 8 Dec). Collect and re-deposit each day."},
  {n:"Top-up Deals",cur:"Top-up points",when:"Kingdom Supreme Gift (daily 100,000 target) + Kingdom Radiance Gift (single top-up ladder)",seen:"2026-12-08",
   best:["You've already claimed the 500 / 2,500 / 5,000 / 10,000 / 25,000 single top-up rewards"],
   skip:["The 100,000-point daily target (teleport skin) and the 50,000 single top-up — far past your budget"],
   items:[],note:"Rewards here come free with money you spend anyway — never top up just to reach a tier."},
  {n:"Blizzard Shop",cur:"Blizzard coins",when:"Blizzard event",seen:"2026-11-05",
   best:["Charm Designs × 30 (500 each = 15,000) — your blocker, uses all your coins","With more coins: Truegold (250, 60) then Truegold Dust (150, 100) — the cheapest per coin"],
   skip:["Mythic General shard (6,000) — poorest value per coin","Lucky Hero Gear chests (1,000) — Mythic Gear covered for your next step","100 Enhancement XP parts","Charm Guides (500) — Designs run out first"],
   items:[["Truegold",250,60],["Truegold Dust",150,100],["Tempered Truegold?",5000,3],["Charm Design",500,30],["Charm Guide",500,30],["Mythic General Hero shard",6000,5],["Lucky Hero Gear chest",1000,15],["100 Enhancement XP part",500,30]],
   note:"Had 15,050 coins on 5 Nov. Value per 1,000 coins (A$): Dust 0.30 · Truegold 0.22 · Designs 0.20 · Lucky chest 0.13 · General shard 0.06."},
  {n:"Lucky Chip Pack (Hero Roulette)",cur:"US$",when:"Hero Roulette",seen:"2026-10-20",
   best:[],skip:["All under 3,000% — use gems (1,500 per token, Spin 10 = 9 tokens)"],items:[["Common — 5 tokens","US$1.99","2,540%"],["Uncommon — 10","US$4.99","2,180%"],["Rare — 20","US$9.99","2,140%"],["Epic — 40","US$19.99","2,120%"]]}
];
const SHOP_MISSING=[];
// events that have (or may have) their own shop / exchange. shop = the SHOP_DB entry once it's saved.
const EVENT_SHOPS=[
  [/kvk|kingdom of power/i,"KvK Shop (Kingdom of Power)"],[/hall of heroes/i,"Hall of Heroes"],[/champagne/i,"Champagne Fair"],
  [/dragon essence|dragon'?s caravan/i,"Dragon's Caravan"],[/hero rally/i,"Path of Honor (Hero Rally paid track)"],[/swordland/i,"Swordland Shop"],
  [/alliance championship$/i,"Alliance Championship Shop"],[/exclusive gear fund/i,"Exclusive Gear Fund"],[/hero roulette/i,"Lucky Chip Pack (Hero Roulette)"],
  [/wavebound voyage/i,"Sails Aloft (Voyage)"],
  [/officer project/i,"Officer Project"],[/fishing/i,"Fishing Tournament"],[/sanctuary/i,"Sanctuary Battle"],[/tri-alliance/i,"Tidal Shop"],
  [/alliance mobilization/i,"Alliance Mobilization"],[/armament/i,"Armament Competition"],[/strongest governor/i,"Strongest Governor"],
  [/merchant empire/i,"Merchant Empire"],[/alliance brawl/i,"Alliance Brawl"],[/golden glaives/i,"Golden Glaives"],[/flamedragon|dragon banquet/i,"Flamedragon Tyrant"],
  [/halloween/i,"Halloween Party"],[/fantasy theater/i,"Theater Shop (Fantasy Theater)"],[/mystic trial/i,"Trial Shop"],[/finder'?s fortune/i,"Finder's Fortune"],[/waypost|adventure stall/i,"Adventure Stall"]];
const evShopSaved=name=>SHOP_DB.some(x=>x.n===name);
const STALE_DAYS=45; // shop / deal data older than this gets a "check" marker
const staleDays=d=>d?Math.round((new Date(gameToday())-new Date(d))/864e5):0;
function staleShops(){ return SG_REGULAR.map(([n])=>SHOP_DB.find(s=>s.n===n)).filter(s=>s&&staleDays(s.seen)>STALE_DAYS); }
const noShop=n=>(state.noShop||[]).includes(n); // events you've marked as having no shop
function eventShopFor(e){ const m=EVENT_SHOPS.find(([re])=>re.test((e&&e.n)||"")); return m?{name:m[1],saved:evShopSaved(m[1])||noShop(m[1]),none:noShop(m[1])}:null; }
function eventShopProgress(){ const all=[...new Set(EVENT_SHOPS.map(x=>x[1]))]; return {saved:all.filter(n=>evShopSaved(n)||noShop(n)).length,none:all.filter(noShop).length,total:all.length,missing:all.filter(n=>!evShopSaved(n)&&!noShop(n))}; }

// the page: a simple shopping list first (one tile per shop, what to buy right now), details tucked below
const SG_REGULAR=[["Trial Shop","Weekly"],["Arena Shop","Weekly"],["Alliance Championship Shop","Weekly"],["KvK Shop (Kingdom of Power)","Weekly"],["Swordland Shop","Every 2 weeks"],["Tidal Shop","Every 2 weeks"],["Alliance Shop — weekly","Weekly"],["Alliance Shop — daily","Daily"],["VIP Shop","Weekly"]];
const SG_EVENT=["Theater Shop (Fantasy Theater)","Halloween Party","Alliance Mobilization","Fishing Tournament","Hall of Heroes","Champagne Fair","Dragon's Caravan","Adventure Stall","Exclusive Gear Fund"];
// weekly tick-list: a shop ticked this period shows done; it resets when the shop refreshes
function shopPeriod(when){ const t=gameToday(); if(/daily/i.test(when)) return t; const wk=weekKey(); if(/2 weeks/i.test(when)){ const n=Math.floor(new Date(wk+"T00:00:00Z").getTime()/(7*864e5)); return "2w"+Math.floor(n/2); } return wk; }
const shopDone=(n,when)=>(state.shopTicks||{})[n]===shopPeriod(when);
const curShort=sh=>String(sh.cur||"").replace(/\s*\(.*$/,"").trim();
const sgShort=n=>n.replace(/ \(.*\)$/,"").replace(/ Shop$/,"").replace(/^Alliance Shop — /,"Alliance ").replace(/^Alliance Championship$/,"Alliance Champ.");
function renderShopGuide(){
  const host=$("#shopGuide"); if(!host) return;
  // (budget notes live on Packs)
  const N=blockerNeeds(), idx=n=>SHOP_DB.findIndex(s=>s.n===n);
  const fdS=s=>s?new Date(s+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"}):"";
  const shopBody=i=>{ const s=SHOP_DB[i]; return liveBuysH(s,N)+(s.best.length?`<div class="sgbest"><b>Usually buy</b><ol>${s.best.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`:"")+
      (s.skip.length?`<div class="sgskip"><b>Skip</b><ul>${s.skip.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:"")+
      (s.items.length?`<details class="fold mt"><summary><span class="grow">Everything it sells</span><small class="faint">seen ${fdS(s.seen)}</small></summary><div class="fbody" style="padding:0"><table class="gtable"><thead><tr><th>Item</th><th>Cost</th><th>${typeof s.items[0][2]==="number"?"Limit":"%"}</th></tr></thead><tbody>${s.items.map(([a,b,c])=>`<tr><td>${esc(a)}</td><td class="mono">${typeof b==="number"?fmt(b):esc(b)}</td><td class="mono">${typeof c==="number"?fmt(c):esc(c)}</td></tr>`).join("")}</tbody></table></div></details>`:"")+
      (s.note?`<p class="muted" style="margin:8px 0 0">${esc(s.note)}</p>`:""); };
  const fold=i=>{ const s=SHOP_DB[i]; return `<details class="fold sgshop"><summary><span class="grow">${esc(s.n)}</span><small class="faint">${esc(s.cur)}</small></summary><div class="fbody">${shopBody(i)}</div></details>`; };
  const regIdx=SG_REGULAR.map(([n])=>idx(n)).filter(i=>i>=0), evIdx=SG_EVENT.map(idx).filter(i=>i>=0), packIdx=SHOP_DB.map((_,i)=>i).filter(i=>!regIdx.includes(i)&&!evIdx.includes(i));
  const ep=eventShopProgress();
  const openShop=i=>{ const sh=SHOP_DB[i]; openSheet({title:sh.n,sub:`${sh.cur}${sh.when?" · "+sh.when:""}`,build(f){ f.innerHTML=shopBody(i); }}); };
  // live event shops: [shop name, event, occurrence]
  const liveEv=[]; liveEvents().forEach(x=>{ const m=eventShopFor(x.e); if(m&&m.saved&&idx(m.name)>=0&&!SG_REGULAR.some(r=>r[0]===m.name)&&SHOP_DB[idx(m.name)].items.some(it=>typeof it[1]==="number")&&!liveEv.some(y=>y[0]===m.name)) liveEv.push([m.name,x.e,x.a]); });
  const KEYS=["mg","threads","designs","tg","mith","gen"];
  const short=KEYS.filter(k=>N[k]&&N[k].short>0);
  // 1. needs bar
  const needH=`<div class="card sghead"><b style="font-size:16px">What you're short of</b>${short.length?`<div class="sgneeds">${short.sort((a,b)=>scarce(b)-scarce(a)).map(k=>`<span class="sgneed sc${scarce(k)}" title="${esc(N[k].what)}">${esc(RES_LABEL[k])} <b>${fmt(N[k].short)}</b></span>`).join("")}</div>`:`<p class="sgblk ok">Nothing blocking right now ✓</p>`}</div>`;
  // 2. live event card(s)
  const C=state.shopCoins||{}, BT=state.shopBest||{};
  const evCard=([name,ev,a])=>{ const i=idx(name), sh=SHOP_DB[i], start=new Date(gameToday()+"T00:00:00Z"); start.setUTCDate(start.getUTCDate()-(a.day-1));
    const sKey=start.toISOString().slice(0,10), end=ev.endOpen?null:new Date(start.getTime()+a.len*864e5), left=end?end-Date.now():0;
    const endTxt=end?`Ends in ${left>864e5?Math.floor(left/864e5)+"d ":""}${Math.floor(left%864e5/36e5)}h · ${end.toLocaleString(undefined,{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}`:"End date not set";
    const per=line=>/every day|a day\b/i.test(line)?gameToday():sKey, done=(line,j)=>BT[name+"|"+j]===per(line);
    const live=liveBuys(sh,N).need, cur=curShort(sh);
    return `<div class="card sgev"><div class="sgev-h"><div><b class="sgev-t">${esc(sgShort(name))}</b><small>${esc(ev.n)} · day ${a.day} of ${a.len}</small></div><label class="sgcoins">${esc(cur)}<input inputmode="numeric" data-coin="${esc(name)}" value="${C[name]!=null?fmt(num(C[name])):""}" placeholder="0" aria-label="${esc(cur)} you have"></label></div>
      <p class="sgev-end${end&&left<864e5?" warn":""}">${icoI("clock")} ${esc(endTxt)}</p>
      ${sh.best.length?`<ol class="sgchk">${sh.best.map((x,j)=>`<li><label><input type="checkbox" data-best="${esc(name)}|${j}" data-per="${per(x)}"${done(x,j)?" checked":""}><span>${esc(x)}</span></label>${/every day|a day\b/i.test(x)?'<small class="pill">daily</small>':""}</li>`).join("")}</ol>`:""}
      ${(()=>{ const sh2=[...new Set(live.filter(x=>!x.stock).map(x=>RES_LABEL[x.k]))], st2=[...new Set(live.filter(x=>x.stock).map(x=>RES_LABEL[x.k]))];
        return (sh2.length?`<p class="faint fs13">From your bag: ${sh2.map(esc).join(", ")} still short.</p>`:"")+(st2.length?`<p class="faint fs13">Hard to get — stock up if coins are left: ${st2.map(esc).join(", ")}.</p>`:""); })()}
      <button class="link" data-open="${i}">Everything it sells &amp; notes ›</button></div>`; };
  // 3. this week: one short row per regular shop
  const resetAt=when=>{ const t=Date.now(), d=new Date(t); const mid=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());
    if(/daily/i.test(when)) return new Date(mid+864e5);
    const wkStart=mid-((d.getUTCDay()+6)%7)*864e5; if(!/2 weeks/i.test(when)) return new Date(wkStart+7*864e5);
    const n=Math.floor(wkStart/(7*864e5)); return new Date((Math.floor(n/2)+1)*2*7*864e5); };
  const rFmt=dt=>dt.toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit"});
  const withBuys=[], none=[];
  SG_REGULAR.forEach(([n,when])=>{ const i=idx(n); if(i<0) return; const sh=SHOP_DB[i], seen=new Set(), top=liveBuys(sh,N).need.filter(x=>!seen.has(x.k)&&seen.add(x.k)).slice(0,3); (top.length?withBuys:none).push({n,when,i,sh,top}); });
  const nDone=withBuys.filter(r=>shopDone(r.n,r.when)).length;
  const wkRow=r=>{ const done=shopDone(r.n,r.when), old=staleDays(r.sh.seen)>STALE_DAYS, cur=curShort(r.sh);
    return `<div class="sgrow${done?" sgdone":""}"><button class="sgr-open" data-open="${r.i}"><span class="sgr-h"><b>${esc(sgShort(r.n))}</b><small>${old?`<span class="warn">seen ${staleDays(r.sh.seen)}d ago</span>`:`${esc(r.when)} · resets ${esc(rFmt(resetAt(r.when)))}`}</small></span>
      <span class="sgr-buys">${r.top.map(x=>`<span>${esc(x.it[0].replace(/ \(.*\)/,""))} <em>${fmt(x.it[1])} ${esc(cur)}</em></span>`).join("")}</span></button>
      <button class="sgtick" data-n="${esc(r.n)}" data-w="${esc(r.when)}" aria-pressed="${done}" aria-label="${done?"Bought":"Mark bought"}: ${esc(r.n)}">${done?"✓":"Done?"}</button></div>`; };
  const weekH=`<div class="card sgweek"><div class="dch"><h3>Regular shops</h3><span class="pill${nDone===withBuys.length?" g":""}">${nDone} / ${withBuys.length} done</span></div>
    ${withBuys.map(wkRow).join("")}${none.length?`<p class="faint fs13 sgnone">Nothing needed: ${none.map(r=>`<button class="link" data-open="${r.i}">${esc(sgShort(r.n))}</button>`).join(", ")}</p>`:""}</div>`;
  // 4. where to buy each thing you're short of (shops you can use now)
  const usable=[...liveEv.map(x=>[x[0],true]),...SG_REGULAR.map(([n])=>[n,false])];
  const fmtU=v=>v>=10?fmt(Math.round(v)):v>=1?(Math.round(v*10)/10).toString():(Math.round(v*100)/100).toString();
  const srcRows=short.map(k=>{ const L=[]; usable.forEach(([n,isLive])=>{ const sh=SHOP_DB[idx(n)]; if(!sh) return; (sh.items||[]).filter(it=>typeof it[1]==="number").forEach(it=>{ const m=ITEM_RES.find(([re])=>re.test(it[0])); if(m&&m[1]===k&&m[2]===1) L.push({n,isLive,u:unitCost(it),cur:curShort(sh),i:idx(n)}); }); });
      const best={}; L.forEach(x=>{ if(!best[x.n]||x.u<best[x.n].u) best[x.n]=x; }); const B=Object.values(best).sort((a,b)=>b.isLive-a.isLive);
      return B.length?`<div class="sgsrc"><b>${esc(RES_LABEL[k])} <small class="faint">${fmt(N[k].short)} short</small></b><span>${B.slice(0,4).map(x=>`<button class="link" data-open="${x.i}">${esc(sgShort(x.n))}</button> ${fmtU(x.u)} ${esc(x.cur)} each${x.isLive?' <span class="pill g">on now</span>':""}`).join("<br>")}</span></div>`:""; }).join("");
  const srcH="";
  host.innerHTML=needH+liveEv.map(evCard).join("")+weekH+srcH+
    `<div class="dlinks">${srcRows?'<button class="link" id="sgWhere">Where to buy what you\'re short of ›</button>':""}<button class="link" id="sgAll">All shops &amp; packs ›</button><button class="link" id="sgSrc">Where supplies come from ›</button>${ep.missing.length?`<button class="link" id="sgCam">${icoI("camera")} ${ep.missing.length} shops to capture ›</button>`:""}</div>`;
  on("sgCam",()=>openCamSheet(true));
  on("sgWhere",()=>openSheet({title:"Where to buy what you're short of",sub:"Each shop uses its own coins — buy where you have coins to spare.",build(f){ f.innerHTML=srcRows; f.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openShop(+b.dataset.open)); }}));
  host.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openShop(+b.dataset.open));
  host.querySelectorAll(".sgtick").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const n=b.dataset.n, w=b.dataset.w, T=state.shopTicks||(state.shopTicks={}), k=shopPeriod(w), snap=JSON.stringify(state); if(T[n]===k) delete T[n]; else T[n]=k; afterEdit(); toast(T[n]?`${sgShort(n)}: bought this ${w==="Daily"?"day":w==="Weekly"?"week":"cycle"} ✓`:`${sgShort(n)}: unticked`,snap); });
  host.querySelectorAll("[data-best]").forEach(c=>c.onchange=()=>{ const T=state.shopBest||(state.shopBest={}); if(c.checked) T[c.dataset.best]=c.dataset.per; else delete T[c.dataset.best]; scheduleSave(); });
  host.querySelectorAll("[data-coin]").forEach(x=>{ x.onfocus=()=>x.select(); x.onkeydown=e=>{ if(e.key==="Enter") x.blur(); }; x.onchange=()=>{ const T=state.shopCoins||(state.shopCoins={}); if(/\d/.test(x.value)){ T[x.dataset.coin]=Math.max(0,Math.round(num(x.value))); x.value=fmt(T[x.dataset.coin]); } else delete T[x.dataset.coin]; scheduleSave(); }; });
  on("sgAll",()=>openSheet({title:"All shops & packs",sub:"Tap one to see what it sells.",build(f){
    f.innerHTML=`<h3 class="sgsec">Shops</h3><div class="card dcard sggrp">${regIdx.map(fold).join("")}</div><h3 class="sgsec">Event shops</h3><div class="card dcard sggrp">${evIdx.map(fold).join("")}</div><h3 class="sgsec">Packs</h3><div class="card dcard sggrp">${packIdx.map(fold).join("")}</div>
      <h3 class="sgsec">Reference</h3><div class="card dcard sggrp"><details class="fold"><summary><span class="grow">How I pick</span></summary><div class="fbody"><ul class="sgrules">${SHOP_RULES.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></details>
      <details class="fold"><summary><span class="grow">Hero seasons</span></summary><div class="fbody"><table class="gtable"><tbody>${Object.entries(HERO_SEASON).map(([k,v])=>`<tr><td class="mono">${k}</td><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></details>
      <details class="fold"><summary><span class="grow">What the icons are</span></summary><div class="fbody"><table class="gtable"><tbody>${ITEM_KEY.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></details></div>
      <p class="faint mt" style="font-size:14px">New shop or pack? Upload a screenshot from Settings → Sync, or to shops/inbox in the repo.</p>`; }}));
  on("sgSrc",()=>openSheet({title:"Where supplies come from",sub:"Free sources and buy order.",build(f){ const src=$("#srcFold .fbody"); f.innerHTML=src?src.innerHTML:""; }}));
}
