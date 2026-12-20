# LIMELIGHT

*Build a theater company. Survive your own success.*

Book three theaters across twelve weeks. A sellout promotes your lead to a star. Two stars stop the deal, but in Repertory you can cast one to see who else turns up.

**Illustrated edition · Revision 0.3** · Solo, portrait first, with a wider two-column layout for desktop.

Call auditions, cast the six scripts, sign hires and manage rehearsal through the festival in weeks 10–12. Standard allows two stars in rehearsal. Try **One star in rehearsal** on deal **22** to replay a winnable season in which the planner finishes with £9. Deal **2** shows where that same planner gets stuck. A different set of choices can change the outcome.

## Play

Use Node.js 22.18 or later. From the repository root, run `npm ci` and `npm run dev`. Open the local address Vite prints. The book opens the rules, the ledger shows your actions and deal number, and the circular arrow starts another game. Undo revises selections until a draw or commitment.

Progress saves locally after each action. **New game** replaces the current save and lets you enter a deal number from 0 to 4294967295 or leave it blank. The opening deck is fixed. The number controls the subsequent shuffles. Repeat the same actions to reproduce the same draws.

## Take a seat for opening night

Call the first audition, select **The Honest Thief** and try **Auto-cast & deal** (or **Suggest cast** in the classic modes). **Raise the curtain** locks the bill and brings your two actors on stage at the Lantern.

Each play has two endings. The actor with the higher rating in their role gets the last exchange. Ties go to the lead. Cast Ada opposite Rose to learn why the thief brought back the pearls. Cast Bea opposite Rose to see what happens when Rose gets the last laugh. A shared school gives the actors an extra moment together.

**Lower the curtain** to see the audience react and read the review on the velvet. On weeks without a premiere, a returning cast gets a shorter scene. The game waits for you to turn the page and remembers your place across reloads. Your device’s reduced motion setting turns off the transitions.

The London Evening Gazette covers each completed night, with opening reviews, returning casts, box office accounts and festival guests. Open **Scrapbook** to reread a scene and its review during the season. A new game replaces the scrapbook along with the save. Older saves start collecting issues at the next settlement.

## Repertory

New games start with £26, weekly reviews and a rotating agency. The director stays on offer until signed. Four of the other 20 hires appear at a time. Two offers rotate each week, so you can see everyone by week nine. Older saves keep their original hires and rotation.

**Try The Night Ferry on deal 5489.** The first five cards include Rose and Bea but no pianist. Cast Bea as lead. The pianist, Dan and Felix arrive. Cast Rose in support to draw Eve, then put the pianist in the crew slot. After the show, look for Gus (£3), Belle (£5), Pip (£3) and Lin (£6) at the agency.

Keep Ada and Dan in rehearsal and sign Lin. She starts as a star. At the next audition, cast her as lead in **The Honest Thief** to draw the missing stagehand and Kit. Cast Dan in support and the stagehand as crew. Hugo and Zora join the agency after the show at £2 each.

The deal continues until two newly drawn stars remain uncast or the cards run out. A star who brings in more cards locks that role and the show. You can still change the other roles or pass on opening this week. [See the audition rules and playtests.](DESIGN.md#casting-stars)

Festival reviews count double. [The performance](DESIGN.md#from-the-stalls) follows the cast you chose. The ending carries no extra reward.

Choose **Standard** or **One star in rehearsal** for the original economy and a single deal per audition. All three modes use the same stage and audience.

## Build and install

Run `npm run build` and `npm run preview` to test the production build. Serve `dist/` over HTTPS or localhost for offline play. After the first online load completes, reopen offline to check the cache. In Safari on iPhone, use Share → Add to Home Screen. Each installation keeps its own save. Load an available update from the banner.

The project follows the TypeScript and Vite layout of PLIMSOLL, HARGREAVES and KUKULCAN. The pure rules live in `src/engine/`, the interactive board and save handling in `src/ui/`, and the manifest, scoped service worker and update code in `src/frame/`. The build generates icons and iPhone launch images from `public/icon-512.png`. Both fonts and their licenses ship locally. All asset paths are relative to the app.

The Pages workflow builds and tests pushes to `main` and supports a manual run. Select GitHub Actions as the Pages source before publishing.

## Artwork

The three house buttons align with the illustrated stage. Each of the 24 actors and six crew members has a card portrait. The six playbills appear in script selection and house details. Performances combine the proscenium and velvet curtain with six sets, the actors in costume and a foreground audience. The scenes, finales and festival sheets supply 24 still illustrations for the Gazette and scrapbook.

The service worker caches the illustrations in `public/art/` for offline play. The production build checks the Apple touch icon, browser icon, manifest icons, launch screens and their cache entries before deployment.

## Verify the rules

- `node scripts/sim.ts --modes rep --trace 0` plays a season using the current economy. The optional `--direction` flag enables rewards from the [earlier directing experiment](DESIGN.md#earlier-directing-experiment).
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
