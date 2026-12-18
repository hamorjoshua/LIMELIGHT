# LIMELIGHT shuffle trials

**The one-star rule still allows a win in 8,353 of the 10,000 tested seasons.** The same player won every season with two stars allowed. These counts measure one player's performance. Another player may win on the remaining seeds.

## Results for revision 0.2

| Strategy | Wins | First interruption or loss |
| --- | ---: | --- |
| Crown with touring manager, printed priorities | 10,000 | None |
| Reuse the director in week 11 | 6,693 | 3,307 in week 11 |
| One star, second slot left empty in weeks 2–8 | 3,682 | 5,017 in week 7 and 1,301 in week 9 |
| Both slots empty in weeks 2–8 | 195 | 8,965 in week 7 and 840 in week 9 |
| Adaptive planner, standard rules | 10,000 | None |
| Adaptive planner, one-star rule | 8,353 | 1,647 dark Crowns in week 11 |

The first four controls match the published counts. With one star, the planner kept all 3,682 control wins, recovered 3,370 week 7 failures and recovered all 1,301 week 9 failures. Every remaining loss came after committing to a replacement and missing the director. Seed 2 shows this risk. Seed 22 shows a successful recovery that opens the Lyric before the Lantern.

## How the player decides

Both players use the Crown opening through week 6. The engine calls for closures **before** the audition. The planner sees the revealed pool, company, current bills, cash, week and rehearsal limit. It receives neither the unseen order nor the seed.

In week 7 it enumerates available two-star Crown sellouts. It searches both remaining opening orders, different casts, three guests and alternative hiring schedules through the week 11 replacement. It rejects overdrawn balances and conflicting assignments, preferring a guaranteed crew to a risky director draw. In weeks 7–8 it reserves a useful star and crew when available. It selects a funded continuation from the actual week 9 audition. The engine checks every subsequent card, guest, fee and closure. The planner cannot undo a closure when the director misses an audition.

The standard rule always led to the same bill in this sample, even though the week 7 reservations varied. With one star the player opened Mask with Ada and Eve 4,983 times, Mask with Ada and Rose 3,317 times, and Will with Bea and Ada 1,700 times. This search keeps the early timetable and the week 11 replacement. It does not exhaust every possible season.

## Reproduce

From the repository root, use Python 3.12 with its standard library.

~~~sh
python3 -m unittest -v
python3 trials.py --seed 22
python3 trials.py --count 10000
FULL_TRIALS=1 python3 -m unittest -v
~~~

The last command compares a fresh run to [results.json](results.json). Each strategy resets a local random generator for each seed 0–9,999. The opening deck stays fixed. Closures enter the discard in cast order and unheld cards in sorted order. Only refills shuffle. Strategies sharing a seed can reach different discards and refill times.

[theatre.py](theatre.py) implements the rules. [player.py](player.py) holds the controls and planner. [test_replays.py](test_replays.py) checks the original £0 ledger, the £7 Crown and one-star finishes, both director gambles under all six refill orders and the alternative first opening. The seed trace prints draw, decision, appeal, gross, fees and closing cash.
