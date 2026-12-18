"""Run from the repository root with Python 3.12."""
import argparse
import json
from collections import Counter
from player import play


def run(n):
    modes = {"Crown W": {}, "reuse T": dict(manager=False), "one star": dict(slots=1),
             "empty holds": dict(slots=0), "planner": dict(adaptive=True),
             "planner one star": dict(adaptive=True, slots=1)}
    outcomes = {k: Counter() for k in modes}
    comparisons = {"planner": "Crown W", "planner one star": "one star"}
    paired = {k: Counter() for k in comparisons}
    lines = {k: Counter() for k in comparisons}
    reservations = {k: Counter() for k in comparisons}
    examples = {}
    for seed in range(n):
        games = {k: play(seed, **kw) for k, kw in modes.items()}
        for key, g in games.items():
            outcomes[key][g.result] += 1
        for key, control in comparisons.items():
            game = games[key]
            before, after = games[control].result, game.result
            paired[key][f"{before} -> {after}"] += 1
            titles = " ".join(f"{r[1].script}-{r[1].cast}" for r in game.log[6:] if r[1].cast)
            lines[key][titles] += 1
            reservations[key][game.log[6][1].hold] += 1
            examples.setdefault(f"{key} / {titles} / {after}", seed)
    return dict(seeds=[0, n - 1], outcomes=outcomes, paired=paired, festival_lines=lines,
                week_7_reservations=reservations, example_seeds=examples)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--count", type=int, default=10000)
    parser.add_argument("--seed", type=int, help="trace one seed with both rehearsal rules")
    args = parser.parse_args()
    if args.seed is None:
        print(json.dumps(run(args.count), indent=2, sort_keys=True))
    else:
        for cap in (2, 1):
            game = play(args.seed, cap, adaptive=True)
            print("Star limit", cap)
            for week, row in enumerate(game.log, 1):
                print(week, *row)
            print(game.result, game.cash)
