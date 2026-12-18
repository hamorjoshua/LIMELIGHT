import unittest
from itertools import permutations
from player import Planner, control, play
from theatre import Theatre, Decision


class Replays(unittest.TestCase):
    def test_original(self):
        t = Theatre(refills={3: "F", 4: "FTHAR", 5: "DEPK", 6: "DREPK",
                             7: "IAFTEPRDK", 9: "KIDEAFH", 10: "EK"})
        rows = [
            ("AHRKB", Decision("Thief", "ARH", hold="KB"), 8, 5, 0, 21),
            ("PDFE", Decision("Ferry", "KDP", hire="T", hold="BE"), 7, 9, 1, 18),
            ("TF", Decision(hold="BE"), 0, 9, 4, 18),
            ("FTHA", Decision("Will", "FAT", hold="BH"), 8, 10, 3, 18),
            ("RDEPK", Decision(hire="I", hold="BH"), 0, 6, 1, 15),
            ("IDREPK", Decision(hire="J", hold="BH"), 0, 6, 3, 9),
            ("JIAF", Decision(hold="JB"), 0, 0, 0, 4),
            ("TEPRDK", Decision("Mask", "JRT", hold="BP"), 8, 5, 0, 2),
            ("KIDEA", Decision("Bell", "BAP", hold="ID"), 9, 11, 1, 5),
            ("FHEK", Decision("Door", "IDH", "F", hold="KE"), 7, 15, 4, 9),
            ("", Decision(guest="K", hold="E"), 0, 15, 10, 9),
            ("", Decision(guest="E"), 0, 15, 19, 0),
        ]
        for w, row in enumerate(rows, 1):
            t.audition({4: ("Thief",), 5: ("Ferry",), 7: ("Will",)}.get(w, ()))
            t.settle(row[1])
            self.assertEqual(t.log[-1], row)
        self.assertEqual(t.result, "win")

    def test_crown_and_one_star_refills(self):
        refills = {3: "KD", 4: "ABKDH", 5: "BEFPR", 7: "EKDFPRBH",
                   9: "KDPBF", 10: "PD", 11: "TAE", 12: "T"}
        for t in [play(0), play(0, slots=1, refills=refills)]:
            self.assertEqual(t.result, "win")
            self.assertEqual([r[-1] for r in t.log], [21,23,24,21,16,7,6,6,4,2,5,7])
            self.assertEqual(t.guests, list("VDI"))

    def test_both_gambles_all_six_orders(self):
        for delayed in [False, True]:
            for order in permutations("AET"):
                t = Theatre()
                for w in range(1, 11):
                    v = t.audition({4: ("Thief",), 5: ("Ferry",)}.get(w, ()))
                    t.settle(control(v, manager=False))
                if delayed:
                    t.audition()
                    t.settle(Decision(guest="D", hold="I"))
                    self.assertEqual(t.cash, 2)
                t.refills = {t.week: order}
                v = t.audition(("Will",))
                if "T" not in v.available:
                    self.assertEqual(order[-1], "T")
                    t.settle(Decision())
                    self.assertEqual(t.result, "dark or weak house")
                    continue
                if delayed:
                    t.settle(Decision("Mask", "AET", "I"))
                else:
                    t.settle(control(v, manager=False))
                    t.settle(control(t.audition(), manager=False))
                self.assertEqual((t.result, t.cash), ("win", 3 if delayed else 12))

    def test_alternative_opening_and_illegal_cast(self):
        t = Theatre(cap=1)
        t.audition()
        with self.assertRaises(ValueError):
            t.settle(Decision("Door", "RRH"))
        t.settle(Decision("Door", "RKH"))
        self.assertNotIn("A", t.stars)
        self.assertEqual(t.log[-1][2], 6)
        u = Theatre(cap=1)
        u.audition()
        with self.assertRaises(ValueError):
            u.settle(Decision(hold="RB"))

    def test_visible_hand_only_and_replanning(self):
        a, b = Theatre(), Theatre()
        a_view, b_view = a.audition(), b.audition()
        b.pile.reverse()
        self.assertEqual(Planner().choose(a_view), Planner().choose(b_view))
        self.assertFalse(hasattr(a_view, "pile"))
        plays = [play(s, 1, adaptive=True) for s in range(60)]
        self.assertGreaterEqual(len({g.log[6][1].cast for g in plays}), 3)
        self.assertGreaterEqual(len({g.log[8][1].script for g in plays}), 2)
        self.assertTrue(any(g.result == "win" and play(s, 1).result == "week 7"
                            for s, g in enumerate(plays)))


if __name__ == "__main__":
    unittest.main()
