"""LIMELIGHT revision 0.2. The engine owns both the shuffle and all card zones."""
from dataclasses import dataclass
from itertools import permutations
from random import Random

# Comedy, drama, song, school. A zero forbids the role.
ACTOR = dict(A=(0, 3, 1, "O"), R=(3, 1, 0, "O"), K=(2, 0, 3, "N"),
             B=(1, 2, 3, "O"), D=(3, 0, 2, "N"), E=(2, 2, 2, "O"),
             F=(1, 3, 0, "N"), I=(3, 1, 2, "N"), J=(2, 3, 0, "O"),
             V=(0, 2, 3, "N"))
PRICE = dict(T=4, I=3, J=4, V=4, W=5)
# lead, support, house (indexed by its crew), sellout
SCRIPT = dict(Thief=(1, 0, "H", 6), Door=(0, 0, "H", 6),
              Ferry=(2, 0, "P", 7), Bell=(2, 1, "P", 7),
              Will=(1, 1, "T", 8), Mask=(1, 0, "T", 8))
GUEST = {10: 1, 11: 2, 12: 0}
OPENING = "AHRKBPDFE"


def qualifies(actor, week):
    return actor in ACTOR and ACTOR[actor][GUEST[week]] >= 2


def appeal(script, pair, stars):
    lead, support = pair
    a, b = ACTOR[lead], ACTOR[support]
    i, j, _, _ = SCRIPT[script]
    if lead == support or not a[i] or not b[j]:
        return 0
    return a[i] + b[j] + (a[3] == b[3]) + (lead in stars) + (support in stars)


def pairs(script, pool, stars):
    for a, b in permutations(sorted(set(pool) & ACTOR.keys()), 2):
        if appeal(script, a + b, stars) >= SCRIPT[script][3]:
            yield a + b


@dataclass(frozen=True)
class Bill:
    script: str
    cast: str
    debut: int
    score: int
    income: int


@dataclass(frozen=True)
class Decision:
    script: str = ""
    cast: str = ""
    guest: str = ""
    hire: str = ""
    hold: str = ""


@dataclass(frozen=True)
class View:
    week: int
    cash: int
    available: frozenset
    company: frozenset
    stars: frozenset
    bills: tuple
    cap: int


class Theatre:
    def __init__(self, seed=0, cap=2, refills=None):
        self.rng = Random(seed)
        self.refills = refills
        self.cap = cap
        self.pile, self.discard = list(OPENING), []
        self.held = ""
        self.stars = set("RBF")
        self.company = set(OPENING)
        self.used, self.guests = set(), []
        self.bills = {}
        self.week, self.cash = 1, 23
        self.log, self.result = [], ""
        self.available = None

    def audition(self, close=()):
        if self.result or self.available is not None:
            raise ValueError("Wrong phase")
        for title in close:
            self.discard.extend(self.bills.pop(title).cast)
        seen, draw = 0, []
        while seen < 2 and (self.pile or self.discard):
            if not self.pile:
                if self.refills is None:
                    self.rng.shuffle(self.discard)
                else:
                    order = self.refills[self.week]
                    if sorted(order) != sorted(self.discard):
                        raise ValueError("Invalid refill")
                    self.discard = list(order)
                self.pile, self.discard = self.discard, []
            card = self.pile.pop(0)
            seen += card in self.stars
            draw.append(card)
        self.draw = "".join(draw)
        self.available = set(draw + list(self.held))
        return View(self.week, self.cash, frozenset(self.available),
                    frozenset(self.company), frozenset(self.stars),
                    tuple(self.bills.values()), self.cap)

    def settle(self, d):
        if self.available is None or self.result:
            raise ValueError("Wrong phase")
        w, pool = self.week, self.available.copy()
        score = 0
        if d.script:
            _, _, house, goal = SCRIPT[d.script]
            if (d.script in self.used or self.cash < 2 or len(d.cast) != 3
                    or len(set(d.cast)) != 3 or not pool.issuperset(d.cast)
                    or d.cast[2] not in (house, "W")
                    or any(SCRIPT[b][2] == house for b in self.bills)):
                raise ValueError("Illegal production")
            score = appeal(d.script, d.cast[:2], self.stars)
            if not score:
                raise ValueError("Illegal role")
            income = 2 + 2 * (score >= goal) + len(self.stars.intersection(d.cast))
            self.bills[d.script] = Bill(d.script, d.cast, w, score, income)
            self.cash -= 2
            self.used.add(d.script)
            pool.difference_update(d.cast)
            if score >= goal:
                self.stars.add(d.cast[0])
        elif d.cast:
            raise ValueError("Cast without a script")
        if w >= 10:
            if len(self.bills) != 3 or any(b.score < SCRIPT[b.script][3]
                                           for b in self.bills.values()):
                self.result = "dark or weak house"
                return
            if not d.guest:
                self.result = "missing guest"
                return
            if d.guest not in pool or not qualifies(d.guest, w):
                raise ValueError("Illegal guest")
            pool.remove(d.guest)
            self.guests.append(d.guest)
        elif d.guest:
            raise ValueError("Early guest")
        gross = sum(b.income for b in self.bills.values())
        fees = sum((w - b.debut) * (w - b.debut + 1) // 2 for b in self.bills.values())
        self.cash += gross - fees - 5
        if self.cash < 0:
            self.result = "insolvent"
        elif w == 12:
            self.result = "win"
        if not self.result and d.hire:
            if d.hire in self.company or PRICE[d.hire] > self.cash:
                raise ValueError("Illegal hire")
            self.company.add(d.hire)
            self.cash -= PRICE[d.hire]
            self.pile.insert(0, d.hire)
        if (len(d.hold) > 2 or len(set(d.hold)) != len(d.hold)
                or not pool.issuperset(d.hold) or len(self.stars.intersection(d.hold)) > self.cap):
            raise ValueError("Illegal hold")
        self.held = d.hold
        self.discard.extend(sorted(pool.difference(d.hold)))
        self.log.append((self.draw, d, score, gross, fees, self.cash))
        self.available = None
        self.week += 1
        zones = self.pile + self.discard + list(self.held) + self.guests
        for bill in self.bills.values():
            zones.extend(bill.cast)
        assert sorted(zones) == sorted(self.company)
