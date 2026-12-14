# Templates — so fewer screenshots are needed

Kingshot reuses the same designs for packs, events and shops. These files hold the patterns.
When Dom says "use the templates", Claude fills in everything the template already knows and only asks for what changes.

| File | What it covers |
|---|---|
| `packs.md` | The standard pack price ladder: gems, VIP bubble, usual %, how event currency scales |
| `event-types.md` | The event layouts seen so far (coin-shop event, ranking event, pass, weekly shop) and what each one needs |
| `icons.md` | What the icons mean, so screenshots can be read without asking |
| `checklist.md` | The fewest screenshots to send for each event type |
| `scarcity.md` | How hard each material is to get — use it to rank buys (notes for Claude, not shown in the app) |
| `hero-gear.md` | Hero Gear XP, Mastery and Red Gear imbuement costs, and which milestones give Expedition vs Conquest bonuses (notes for Claude) |
| `masters.md` | Master skill paths and targets from the Blackted guide series, per master, with Dom's current levels (notes for Claude) |

## How to use them (for Dom)
Say, for example: **"New coin-shop event called X, use the templates"** and send only the screenshots in `checklist.md`.

## Rules for Claude
- Mark anything filled in from a template with `(template)` in the app data, so it is clear it was not seen. Replace it when a screenshot confirms it.
- If a screenshot shows something different from the template, the screenshot wins. Then update the template if the new pattern is likely to repeat.
- Only add a pattern here after it has been seen in at least two events or packs.
