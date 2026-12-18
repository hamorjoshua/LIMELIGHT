"""Fixed controls and a public-information festival planner for LIMELIGHT."""
from functools import lru_cache
from itertools import permutations
from theatre import ACTOR, PRICE, Decision, Theatre, pairs, qualifies

STARS = frozenset("ARBEF")  # locked in by the shared first two sellouts
COMPANY = frozenset("ARBEFKD")
PRIORITY = ("RK",) + ("AERBF",) * 5 + ("RBF",) * 2 + ("FKPD", "D", "", "")


def crown(week, manager=True):
    title, cast = {1: ("Thief", "ABH"), 2: ("Ferry", "ERP"), 7: ("Will", "AET"),
                   9: ("Door", "RBH"), 10: ("Bell", "KFP"),
                   11: ("Mask", "AEW" if manager else "AET")}.get(week, ("", ""))
    hire = {6: "T", 9: "V", 10: "W" if manager else "I",
            11: "I" if manager else ""}.get(week, "")
    return title, cast, {10: "V", 11: "D", 12: "I"}.get(week, ""), hire


def control(view, manager=True, slots=2):
    w = view.week
    title, cast, guest, hire = crown(w, manager)
    if not view.available.issuperset(cast + guest):
        return None
    priority = "I" if w == 11 and not manager else PRIORITY[w - 1]
    n = slots if 2 <= w <= 8 else 2
    hold = "".join(c for c in priority if c in view.available.difference(cast + guest))[:n]
    return Decision(title, cast, guest, hire, hold)


def receipts(pair):
    return 4 + len(STARS.intersection(pair))


@lru_cache(None)
def endings(first, leads):
    """Enumerate compatible, solvent festival continuations after a Crown opening.

    With two stars in the Crown the balance entering week 9 is £6.
    Choose an opening order, three casts, three guests and a hiring schedule.
    A second crew member avoids dependence on T returning in week 11.
    """
    pool = COMPANY.difference(leads)
    replacement = "Mask" if first == "Will" else "Will"
    options = []
    for (title9, crew9), (title10, crew10) in permutations([("Door", "H"), ("Bell", "P")]):
        for pair9 in pairs(title9, pool, STARS):
            rem = pool.difference(pair9)
            # Retaining a star must give next week's full audition.
            if len(rem & STARS) > 2:
                continue
            for hire9, hire2 in permutations("VIJ", 2):
                cash9 = 6 - 2 + 6 + receipts(pair9) - 3 - 5 - PRICE[hire9]
                if cash9 < 2:
                    continue
                for pair10 in pairs(title10, rem.union(hire9), STARS):
                    outside = rem.union(hire9).difference(pair10)
                    income = receipts(pair9) + receipts(pair10)
                    for g10 in sorted(outside):
                        if not qualifies(g10, 10):
                            continue
                        spare, = outside.difference(g10)
                        for manager in (True, False):
                            hire10 = "W" if manager else hire2
                            cash10 = cash9 - 2 + income + 6 - 7 - 5 - PRICE[hire10]
                            if cash10 < 2:
                                continue
                            last = set(leads + spare + ("" if manager else hire2))
                            for pair11 in pairs(replacement, last, STARS):
                                gross = income + receipts(pair11)
                                cash11 = cash10 - 2 + gross - 4 - 5 - (PRICE[hire2] if manager else 0)
                                finish = cash11 + gross - 10 - 5
                                if min(cash11, finish) < 0:
                                    continue
                                for g11 in sorted(last.difference(pair11)):
                                    if not qualifies(g11, 11):
                                        continue
                                    g12, = last.union(hire2).difference(pair11 + g11)
                                    if not qualifies(g12, 12):
                                        continue
                                    plan = (
                                        Decision(title9, pair9 + crew9, hire=hire9),
                                        Decision(title10, pair10 + crew10, g10, hire10, spare),
                                        Decision(replacement, pair11 + ("W" if manager else "T"),
                                                 g11, hire2 if manager else "", "" if manager else g12),
                                        Decision(guest=g12),
                                    )
                                    options.append(((manager, finish, cash10), plan))
    return sorted(options, key=lambda option: option[0], reverse=True)


def reserve(pool, priority, cap):
    held = ""
    for c in priority:
        if c in pool and len(held) < 2 and (c not in STARS or len(STARS.intersection(held)) < cap):
            held += c
    return held


class Planner:
    def __init__(self):
        self.plan = None
        self.first = None
        self.miss = ""

    def close(self, week):
        if week == 11 and self.plan:
            return (self.first[0],)
        return {4: ("Thief",), 5: ("Ferry",)}.get(week, ())

    def choose(self, view):
        w, pool = view.week, view.available
        if w < 4:
            return control(view)
        if w < 7:
            hold = reserve(pool, "AERBF", view.cap)
            return Decision(hire="T" if w == 6 else "", hold=hold)
        if w == 7:
            scores = []
            # Rank every available two-star Crown sellout by its best funded ending.
            for title in ("Will", "Mask"):
                for pair in pairs(title, pool & view.stars, view.stars):
                    options = endings(title, pair)
                    if options:
                        score = options[0][0]
                        scores.append(((score[0], len({p[0].script for s, p in options if s[0]}),
                                        score[1], len(options)), title, pair))
            if not scores:
                self.miss = "week 7"
                return Decision()
            _, title, pair = max(scores)
            self.first = (title, pair)
            return Decision(title, pair + "T", hold=self.protect(pool.difference(pair + "T"), view.cap))
        if not self.first or self.miss:
            return Decision()
        if w == 8:
            return Decision(hold=self.protect(pool, view.cap))
        if w == 9:
            for _, plan in endings(*self.first):
                d = plan[0]
                if pool.issuperset(d.cast):
                    rest = pool.difference(d.cast)
                    keep = reserve(rest, "RBEFAKDPH", view.cap)
                    free = STARS.difference(self.first[1] + d.cast + keep)
                    if len(free) <= 1:
                        self.plan = plan
                        return Decision(d.script, d.cast, hire=d.hire, hold=keep)
            self.miss = "week 9"
            return Decision()
        d = self.plan[w - 9]
        if not pool.issuperset(d.cast + d.guest):
            self.miss = f"week {w}"
            return Decision()
        return d

    def protect(self, pool, cap):
        # Two stars are already working. One reserved star exposes both others.
        # Use the remaining space for the crew of the most promising next bill.
        choices = endings(*self.first)
        preferred = choices[0][1][0].cast
        stars = "".join(dict.fromkeys(c for c in preferred + "RBEFA" if c in STARS))
        crews = "HP" if preferred[-1] == "H" else "PH"
        return reserve(pool, crews[:1] + stars + crews[1:] + "KD", cap)


def play(seed, slots=2, manager=True, adaptive=False, refills=None):
    game = Theatre(seed, cap=max(1, slots), refills=refills)
    bot = Planner() if adaptive else None
    while not game.result:
        w = game.week
        close = bot.close(w) if bot else {4: ("Thief",), 5: ("Ferry",), 11: ("Will",)}.get(w, ())
        view = game.audition(close)
        d = bot.choose(view) if bot else control(view, manager, slots)
        if d is None:
            game.result = f"week {w}"
            break
        game.settle(d)
    if bot and bot.miss:
        game.result = bot.miss + " / " + game.result
    return game
