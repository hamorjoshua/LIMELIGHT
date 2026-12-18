"""Refresh the browser replay cases from the Python reference player."""
from dataclasses import asdict
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import player

fixtures = []
for seed, cap in [(0, 2), (22, 1), (2, 1)]:
    game = player.play(seed, cap, adaptive=True)
    fixtures.append(dict(
        seed=seed, mode="one" if cap == 1 else "standard", win=game.result == "win",
        weeks=[[row[0], asdict(row[1]), row[-1]] for row in game.log],
    ))

(ROOT / "test" / "fixtures.json").write_text(
    json.dumps(fixtures, indent=2) + "\n", encoding="utf-8",
)
