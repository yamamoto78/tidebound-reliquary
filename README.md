# Tidebound Reliquary

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yamamoto78/tidebound-reliquary/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yamamoto78/tidebound-reliquary/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A sunken-cathedral roguelike deckbuilder. You are the **Lantern Keeper**, diving a
flooded nave floor by floor: play prayer-cards against drowned guardians, claim
relics, and silence **The Drowned Cantor** at the top before your light goes out.

![Map](screenshots/1-map.jpg)
![Combat](screenshots/2-combat.jpg)
![Rewards](screenshots/3-reward.jpg)
![Boss](screenshots/4-boss.jpg)

## How to run

- Open `game/index.html` in any desktop browser — fully offline, no build step,
  no network requests, no external assets.
- Or serve it: `node serve.ts` then visit <http://localhost:8123/>.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes the entry dossier to `out/dossier.json`.
- Deterministic runs: append `?seed=20261213`. Screenshot states:
  `?shot=map|combat|reward|boss&seed=20261213`.

## Features

- **Branching 13-floor map** — battles, elites, rests (heal or upgrade), shops
  (cards / relics / potions / card removal), events with choices, treasure, and
  the boss at the top. Visited path traced in gold; next rooms glow.
- **30 distinct cards** across Common / Uncommon / Rare and Attack / Skill /
  Power, costs 0–3: multi-hit, AoE, exhaust, draw, energy gain, healing,
  scaling damage, and persistent Powers. Every card upgrades to a stronger `+`
  version with a gold frame. 10-card starting deck.
- **12 relics** with real effects (+energy, first-turn draw, starting Block and
  Strength, Brine on all enemies, gold bonus, damage reduction, …), shown in a
  persistent relic bar with tooltips. Earned from elites, treasure, shops, events.
- **8 enemy types** — Drowned Acolyte, Hooded Bell-Ringer, Coral Knight, Moth
  Oracle, Tide Serpent, Choir Wraith, Barnacle Husk, and the 165-HP boss
  **The Drowned Cantor** — each a layered inline-SVG figure with HP bar, Block,
  status chips, and a readable **intent badge** ("Intent: Attack 12 · Funeral Peal", defend,
  buff, heal, curse) shown before your turn.
- **Statuses**: Block, Strength, Vulnerable (+50% attack damage taken), Weak
  (−25% dealt), and **Brine** (damage every turn, then decays).
- **Combat feel**: fanned hand with hover-raise, click-to-target attacks, energy
  orbs ("ENERGY 3 / 3" labeled), draw/discard/exhaust piles with click-to-view,
  floating damage numbers, screen shake, turn banner, combat log, WebAudio
  synth sounds, and a layered cathedral backdrop (arches, rose window, god
  rays, rising bubbles) behind every screen.
- **Run structure**: gold + choose-1-of-3 card rewards, elite relic choices,
  potions (2 slots), always-visible HP/gold/floor HUD, deck viewer, and
  victory/defeat screens with floors, cards played, damage, time, and score.
- **Seeded RNG** — the same `?seed=` always produces the same map and run.

## Controls

| Input | Action |
|---|---|
| Mouse | Click glowing map rooms; click a card, then click an enemy to target attacks (Skills/Powers play immediately); click piles/relics/potions |
| `1`–`9` | Select card in hand |
| `E` / `Space` | End turn |
| `M` | Map |
| `D` | Deck viewer |
| `Esc` | Close modal / cancel targeting |

## Tech

Vanilla HTML/CSS/JS (`game/index.html`, `game/style.css`, `game/src/main.js`).
All art is inline SVG and CSS gradients; all sound is synthesized with WebAudio.
`main.ts` and `serve.ts` are dependency-free Node 22 scripts.

## License

MIT — see [LICENSE](LICENSE).
