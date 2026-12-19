# LIMELIGHT

*Build a theater company. Survive your own success.*

Book three theaters across twelve weeks. A sellout promotes your lead to a star, shortening future auditions just when you need a deeper company.

**Playable prototype · Revision 0.2** · Solo, portrait first, with a wider two-column layout for desktop.

Call auditions, cast the six scripts, sign hires and manage rehearsal through the festival in weeks 10–12. Standard allows two stars in rehearsal. Try **One star in rehearsal** on deal **22** to replay a winnable season in which the planner finishes with £9. Deal **2** shows where that same planner gets stuck. A different set of choices can change the outcome.

## Play

Use Node.js 22.18 or later. From the repository root, run `npm ci` and `npm run dev`. Open the local address Vite prints. The book opens the rules, the ledger shows your actions and deal number, and the circular arrow starts another game. Undo revises selections until a draw or commitment.

Progress saves locally after each action. **New game** replaces the current save and lets you enter a deal number from 0 to 4294967295 or leave it blank. The opening deck is fixed. The number controls the subsequent shuffles. Repeat the same actions to reproduce the same draws.

## Opening nights and notices

Every week ends with the night itself: each lit house raises its curtain, fills its rows and reports its takings, and dark houses show what an empty week costs. Each opening plays out first as its own scene: the cast takes the stage, the appeal tally lights up against the sellout mark, and the critics give their stars. Meeting the target earns three stars, and each point above it adds one, up to five. Every festival night reviews all three houses, and the season's total is your score. Notices never change cash or victory, so every recorded replay and trial still holds. Auditions deal the week's cards one at a time and name the star who ended the call. A win ends in a curtain call with the season's playbill.

## Repertory

New games start in **Repertory**, a prototype rule set. Four hires rotate through the agency each week while the director stays on offer, every running show earns critics' stars each week, and raves earn extra receipts. Choose **Standard** under New game for the original season. `npm run sim` compares both rule sets over thousands of seeded seasons. See [Repertory](DESIGN.md#repertory) for the rules and results.

## Build and install

Run `npm run build` and `npm run preview` to test the production build. Serve `dist/` over HTTPS or localhost for offline play. After the first online load completes, reopen offline to check the cache. In Safari on iPhone, use Share → Add to Home Screen. Each installation keeps its own save. Load an available update from the banner.

The project follows the TypeScript and Vite layout of PLIMSOLL, HARGREAVES and KUKULCAN. The pure rules live in `src/engine/`, the interactive board and save handling in `src/ui/`, and the manifest, scoped service worker and update code in `src/frame/`. The build generates icons and iPhone launch images from `public/icon-512.png`. Both fonts and their licenses ship locally. All asset paths are relative to the app.

The Pages workflow builds and tests pushes to `main` and supports a manual run. Select GitHub Actions as the Pages source before publishing.

## Artwork

The three house buttons align with the illustrated stage. The company sheet supplies the cast portraits, and the six playbills appear in script selection and house details.

The service worker caches the illustrations in `public/art/` for offline play. The production build checks the Apple touch icon, browser icon, manifest icons, launch screens and their cache entries before deployment.

## Verify the rules

- `npm test` checks the game engine against recorded plays and verifies Python-compatible seeded shuffles across a save and reload.
- `python3 -m unittest discover` runs the Python replay and trial tests.
- `python3 scripts/export_fixtures.py` regenerates `test/fixtures.json` from the Python player. Review any differences before committing them.
- `npm run balance` runs the full Python shuffle study. The app itself needs no Python process.

## Design and evidence

- [Rules and turn sequence](DESIGN.md)
- [Original festival season](DESIGN.md#a-season-you-can-replay)
- [A festival premiere in week 11](DESIGN.md#the-crown-replacement)
- [Shuffle trials and limitations](DESIGN.md#shuffle-trials)
- [Adaptive player, replay tests and reproducible results](TRIALS.md)
