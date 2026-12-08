# Pack template — the standard price ladder

Seen on the Adventure Coin Packs (8 Dec 2026) and matching every pack logged in `js/value.js` and `js/shops.js`.
Prices are A$ (the game shows "$").

| Tier name (usual) | Price | Gems | VIP bubble | Usual % | Limit |
|---|---|---|---|---|---|
| Free | 0 | — | — | — | 1 a day |
| Ordinary 1 | 1.49 | 500 | 500 | 3,600% | 1 a day |
| Ordinary 2 | 2.99 | 1,000 | 1,000 | 3,600–4,000% | 1 a day |
| Ordinary 3 | 7.99 | 2,500 | 2,500 | 3,000–4,600% | 1 a day |
| Uncommon | 14.99 | 5,000 | 5,000 | 3,000–5,000% | 1 a day |
| Rare | 30.99 | 10,000 | 10,000 | 2,600–3,100% | 1 a day |
| Epic | 79.99 | 25,000 | 25,000 | 2,500% | 1 a day |
| Mythic | 159.99 | 50,000 | 50,000 | 2,450% | up to 3 a day |

Weekly / monthly cards and passes use the same prices: 7.99 or 14.99.

## Rules of thumb
- **Gems = VIP bubble = price tier.** If one is known, the others are too.
- **% falls as the price rises.** Under the 3,000% rule, A$30.99 and up are almost always a skip.
- **Event currency in a pack ladder** (Adventure Coins, 8 Dec): 20 / 40 / 80 / 120 / 200 / 500 / 1,000. The cheap packs give the most currency per dollar (13 per A$ at 1.49 and 2.99, 10 per A$ at 7.99, 8 per A$ at 14.99).
- **The other items in a pack** grow with the tier: Adventure packs had 5 / 10 / 25 / 40 / 60 VIP-style tokens and 40 / 80 / 200 / 400 / 800 chests. Use the ratio of the tier's gems to guess them (marked `(template)`).
- The cheapest packs (1.49, 2.99) are usually the best % — check them first.

## Filling a new pack ladder from one screenshot
1. Read the price and % of each visible pack.
2. Fill gems and VIP from this table.
3. Fill currency from the event's own cheapest pack × the ratio above, marked `(template)`.
4. Add packs at 3,000%+ to `VALUE_DB` in `js/value.js`; note the rest as "skip" in the shop note.
