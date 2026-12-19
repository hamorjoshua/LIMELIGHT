# LIMELIGHT

*Build a theater company. Survive your own success.*

Book three theaters across twelve weeks. A sellout promotes your lead to a star, shortening future auditions just when you need a deeper company.

**Illustrated edition · Revision 0.3** · Solo, portrait first, with a wider two-column layout for desktop.

Call auditions, cast the six scripts, sign hires and manage rehearsal through the festival in weeks 10–12. Standard allows two stars in rehearsal. Try **One star in rehearsal** on deal **22** to replay a winnable season in which the planner finishes with £9. Deal **2** shows where that same planner gets stuck. A different set of choices can change the outcome.

## Play

Use Node.js 22.18 or later. From the repository root, run `npm ci` and `npm run dev`. Open the local address Vite prints. The book opens the rules, the ledger shows your actions and deal number, and the circular arrow starts another game. Undo revises selections until a draw or commitment.

Progress saves locally after each action. **New game** replaces the current save and lets you enter a deal number from 0 to 4294967295 or leave it blank. The opening deck is fixed. The number controls the subsequent shuffles. Repeat the same actions to reproduce the same draws.

## Direct an opening night

Call the first audition, select **The Honest Thief** and try **Suggest cast**. Ada, Rose and the stagehand can fill the Lantern. **Raise the curtain** locks the bill. Read the illustrated scene, then choose who takes the last exchange.

- **Spotlight Ada** to discover why the thief brought back the pearls. In Repertory the newly promoted lead earns *A Commanding Silence*, worth +1 appeal the next time Ada leads a drama.
- **Give Rose the room** to play for laughs. In Repertory this sellout earns a £2 encore tonight. Ada still becomes a star.

Each of the six scripts has two endings. The actors you cast deliver the lines. A shared school gives them an extra moment together. Every page is still and waits for you. Resume at the same choice or page after a reload.

The London Evening Gazette covers each completed night, with opening reviews, returning casts, box office accounts and festival guests. Open **Scrapbook** to reread a scene and its review during the season. A new game replaces the scrapbook along with the save. Older saves start collecting issues at the next settlement.

## Repertory

New games start with £26, weekly reviews and a rotating agency. Festival reviews count double. Choosing a lead or supporting player changes both the scene and the reward. See [directing and rewards](DESIGN.md#directing-an-opening) for exact rules and simulation results.

Choose **Standard** or **One star in rehearsal** for the original economy. You can direct the scenes in both modes. Your decisions there change the story and the newspaper only.

## Build and install

Run `npm run build` and `npm run preview` to test the production build. Serve `dist/` over HTTPS or localhost for offline play. After the first online load completes, reopen offline to check the cache. In Safari on iPhone, use Share → Add to Home Screen. Each installation keeps its own save. Load an available update from the banner.

The project follows the TypeScript and Vite layout of PLIMSOLL, HARGREAVES and KUKULCAN. The pure rules live in `src/engine/`, the interactive board and save handling in `src/ui/`, and the manifest, scoped service worker and update code in `src/frame/`. The build generates icons and iPhone launch images from `public/icon-512.png`. Both fonts and their licenses ship locally. All asset paths are relative to the app.

The Pages workflow builds and tests pushes to `main` and supports a manual run. Select GitHub Actions as the Pages source before publishing.

## Artwork

The three house buttons align with the illustrated stage. The company and agency sheets supply cast portraits. The six playbills appear in script selection and house details. The scenes, finales and festival sheets supply 24 still illustrations. Ada and Rose have their own panels for *The Honest Thief*. Other pairings use the play’s setting and props alongside portraits of the actual cast.

The service worker caches the illustrations in `public/art/` for offline play. The production build checks the Apple touch icon, browser icon, manifest icons, launch screens and their cache entries before deployment.

## Verify the rules

- `node scripts/sim.ts --modes rep --direction lead --trace 0` follows Ada from the Lantern in week 1 to the Crown in week 7. Substitute `support` to test the other cue. Omitting direction preserves the original simulation control.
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
