import { base, check, shuffle, toggle } from './random.ts'
export const names: Record<string, string> = {
  A: 'Ada',
  R: 'Rose',
  K: 'Kit',
  B: 'Bea',
  D: 'Dan',
  E: 'Eve',
  F: 'Felix',
  H: 'Stagehand',
  P: 'Pianist',
  T: 'Director',
  I: 'Iris',
  J: 'Jack',
  V: 'Vera',
  W: 'Touring manager',
  L: 'Lou',
  M: 'Max',
  N: 'Nell',
  O: 'Otto',
  G: 'Gloria',
  C: 'Celia',
  U: 'Una',
  Y: 'Yves',
  p: 'Pip',
  h: 'Hugo',
  z: 'Zora',
  l: 'Lin',
  g: 'Gus',
  b: 'Belle',
  S: 'Flyman',
  Q: 'Accompanist',
}
export const roles = ['Comedy', 'Drama', 'Song']
export const actors: Record<string, [number, number, number, string]> = {
  A: [0, 3, 1, 'Old'],
  R: [3, 1, 0, 'Old'],
  K: [2, 0, 3, 'New'],
  B: [1, 2, 3, 'Old'],
  D: [3, 0, 2, 'New'],
  E: [2, 2, 2, 'Old'],
  F: [1, 3, 0, 'New'],
  I: [3, 1, 2, 'New'],
  J: [2, 3, 0, 'Old'],
  V: [0, 2, 3, 'New'],
  L: [3, 0, 3, 'Old'],
  M: [0, 3, 2, 'New'],
  N: [2, 2, 2, 'New'],
  O: [1, 1, 1, 'Old'],
  G: [2, 3, 1, 'New'],
  C: [3, 2, 1, 'Old'],
  U: [1, 3, 2, 'New'],
  Y: [2, 1, 3, 'New'],
  p: [3, 1, 1, 'Old'],
  h: [0, 3, 1, 'New'],
  z: [1, 0, 3, 'New'],
  l: [1, 3, 2, 'Old'],
  g: [3, 2, 0, 'New'],
  b: [2, 2, 3, 'Old'],
}
/** The crew slot each card can fill. The touring manager fills any. */
export const crewOf: Record<string, string> = { H: 'H', S: 'H', P: 'P', Q: 'P', T: 'T', W: '*' }
export const fees: Record<string, number> = {
  T: 4,
  I: 3,
  J: 4,
  V: 4,
  W: 5,
  L: 5,
  M: 4,
  N: 3,
  O: 1,
  G: 6,
  C: 4,
  U: 4,
  Y: 4,
  p: 3,
  h: 2,
  z: 2,
  l: 6,
  g: 3,
  b: 5,
  S: 2,
  Q: 2,
}
const originalPool = 'IJVWLMNOGSQ'
/** The director stays on offer while the other hires rotate. */
export const REP = {
  pool: originalPool + 'CUYphzlgb',
  standing: 'T',
  offers: 4,
  rotation: 2,
  festival: 2,
  buzz: 1, // extra receipts per critics' star above three
  cash: 26,
}
export const isRep = (s: { mode: string }) => s.mode === 'rep'
export const houses = ['Lantern', 'Lyric', 'Crown']
export const scripts = [
  { name: 'The Honest Thief', house: 0, lead: 1, support: 0, crew: 'H', target: 6 },
  { name: 'The Wrong Door', house: 0, lead: 0, support: 0, crew: 'H', target: 6 },
  { name: 'The Night Ferry', house: 1, lead: 2, support: 0, crew: 'P', target: 7 },
  { name: 'The Last Bell', house: 1, lead: 2, support: 1, crew: 'P', target: 7 },
  { name: 'A Winter Will', house: 2, lead: 1, support: 1, crew: 'T', target: 8 },
  { name: 'The Velvet Mask', house: 2, lead: 1, support: 0, crew: 'T', target: 8 },
]
export type Cue = 'lead' | 'support'
export type Direction = {
  cue: Cue
  reward: 'notice' | 'ovation' | 'encore' | 'none'
  amount: number
  promoted: boolean
}
export type Edition = {
  week: number
  productions: number[]
  guest: string
  cash: number
  accounts: string
  points: number
}
export type Bill = {
  direction?: Direction
  // Script that won the lead's one-use notice, if it was spent here.
  redeemed?: number
  id: number
  cast: string
  start: number
  appeal: number
  income: number
  sold: boolean
}
export function initial(seed: number, mode = 'standard') {
  const s = {
    ...base(seed, mode),
    week: 1,
    cash: 23,
    phase: 'close',
    stars: 'RBF',
    pile: [...'AHRKBPDFE'],
    discard: [] as string[],
    held: '',
    available: '',
    committed: '',
    used: [] as number[],
    runs: [] as Bill[],
    history: [] as Bill[],
    editions: [] as Edition[],
    nights: [] as number[][],
    guests: '',
    agency: 'TIJVW',
    hires: mode === 'rep' ? REP.standing + REP.pool : 'TIJVW',
    rotation: mode === 'rep' ? REP.rotation : 0,
    offers: '',
    weekly: [] as number[],
    close: [] as string[],
    script: -1,
    cast: ['', '', ''],
    slot: 0,
    guest: '',
    reserve: [] as string[],
    hire: '',
    last: '',
  }
  if (mode === 'rep') {
    s.cash = REP.cash
    const pool = [...REP.pool]
    shuffle(pool, s.rng)
    s.offers = pool.slice(0, REP.offers).join('')
    s.agency = REP.standing + pool.slice(REP.offers).join('')
    s.stars += 'Gl'
  }
  return s
}
export type State = ReturnType<typeof initial>
/** The hires a player can sign this week. */
export const market = (s: State) =>
  isRep(s) ? [...REP.standing].filter((k) => s.agency.includes(k)).join('') + s.offers : s.agency
/** Earlier Repertory saves rotate just the oldest offer. */
export const departures = (s: State) => (isRep(s) ? [...s.offers.slice(0, s.rotation ?? 1)] : [])
/** A saved season keeps its original roster even if the agency grows. */
export const hires = (s: State) => s.hires ?? (isRep(s) ? REP.standing + originalPool : 'TIJVW')
export const signed = (s: State) =>
  [...hires(s)].filter((k) => !s.agency.includes(k) && !(s.offers ?? '').includes(k)).join('')
export const rent = (age: number) => (age * (age - 1)) / 2
/** Critics' stars, 1–5. Meeting the target earns three. Each point above it adds one. */
export const review = (b: Pick<Bill, 'id' | 'appeal'>) =>
  Math.max(1, Math.min(5, b.appeal - scripts[b.id]!.target + 3))
export const notices = ['', 'Panned', 'Mixed notices', 'Warm notices', 'Raves', 'A triumph']
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0)
export const acclaim = (s: State) =>
  isRep(s) ? (s.result && !s.won ? 0 : sum(s.weekly ?? [])) : sum((s.nights ?? []).flat())
export function verdict(total: number, mode = 'standard') {
  if (mode === 'rep') {
    if (total >= 145) return 'A legend of the stage'
    if (total >= 130) return "The critics' darling"
    if (total >= 115) return 'The talk of the town'
    return 'A respectable season'
  }
  if (total >= 38) return 'A legend of the stage'
  if (total >= 34) return "The critics' darling"
  if (total >= 30) return 'The talk of the town'
  return 'A respectable season'
}
export const guestRole = (s: State) => [1, 2, 0][s.week - 10] ?? -1
export const eligible = (s: State, id: string) => Number(actors[id]?.[guestRole(s)] || 0) >= 2
export const runAt = (s: State, house: number) => s.runs.find((r) => scripts[r.id]!.house === house)
export function fits(s: State, id: string, slot: number) {
  const p = scripts[s.script]
  if (!p || !id || !s.available.includes(id)) return false
  return slot === 2
    ? crewOf[id] === p.crew || crewOf[id] === '*'
    : Number(actors[id]?.[slot === 0 ? p.lead : p.support] || 0) > 0
}
export const specialNotices = ['Perfect Timing', 'A Commanding Silence', 'A Voice in the Dark']

/** Read the immutable history instead of maintaining a second inventory of clippings. */
export function clipping(s: State, actor: string, role: number) {
  return (s.history ?? []).find(
    (b) =>
      b.direction?.reward === 'notice' &&
      b.cast[0] === actor &&
      scripts[b.id]!.lead === role &&
      !s.history.some((later) => later.redeemed === b.id),
  )
}

/** The stronger performance gets the final exchange. Ties stay with the lead.
 * This is staging only. It never changes the previewed bill or consumes a draw. */
export function performance(bill: Bill): Cue {
  if (bill.direction) return bill.direction.cue
  const p = scripts[bill.id]!
  const lead = Number(actors[bill.cast[0]!]![p.lead])
  const support = Number(actors[bill.cast[1]!]![p.support])
  return support > lead ? 'support' : 'lead'
}

/** Retained for the directed simulations and replays from the previous edition. */
export function direction(s: State, bill: Bill, cue: Cue): Direction {
  const p = scripts[bill.id]!
  const promoted = bill.sold && !s.stars.includes(bill.cast[0]!)
  if (!isRep(s)) return { cue, promoted, reward: 'none', amount: 0 }
  if (cue === 'support') {
    const skill = actors[bill.cast[1]!]![p.support]
    return { cue, promoted, reward: 'encore', amount: bill.sold && skill === 3 ? 2 : 1 }
  }
  const repeat =
    promoted &&
    s.week < 12 &&
    scripts.some((other, i) => i !== bill.id && !s.used.includes(i) && other.lead === p.lead)
  // A breakthrough can only pay off if the actor can lead another matching script.
  return repeat
    ? { cue, promoted, reward: 'notice', amount: 1 }
    : { cue, promoted, reward: 'ovation', amount: bill.sold ? 2 : 1 }
}

export function preview(s: State): Bill | null {
  const p = scripts[s.script]
  if (!p || s.cast.some((id, i) => !fits(s, id, i)) || new Set(s.cast).size !== 3) return null
  const a = actors[s.cast[0]!]!,
    b = actors[s.cast[1]!]!
  const stars = s.cast.filter((k) => s.stars.includes(k)).length
  const previous = clipping(s, s.cast[0]!, p.lead)
  const appeal =
    Number(a[p.lead]) + Number(b[p.support]) + Number(a[3] === b[3]) + stars + Number(!!previous)
  const sold = appeal >= p.target
  // Repertory: raves bring word of mouth.
  const buzz = isRep(s) ? REP.buzz * Math.max(0, review({ id: s.script, appeal }) - 3) : 0
  return {
    id: s.script,
    ...(previous && { redeemed: previous.id }),
    cast: s.cast.join(''),
    start: s.week,
    appeal,
    sold,
    income: 2 + 2 * Number(sold) + stars + buzz,
  }
}
// Work only with the visible audition. Leave a selected festival guest out of every proposal.
export function bestCast(s: State, id: number): Bill | undefined {
  const p = scripts[id]
  if (!p || runAt(s, p.house) || s.used.includes(id)) return
  if (s.committed && id !== s.script) return
  const trial = { ...s, script: id }
  const pool = [...s.available].filter((k) => k !== s.guest)
  const crew = pool.find((k) => fits(trial, k, 2))
  if (!crew) return
  let best: Bill | undefined
  for (const a of pool)
    for (const b of pool) {
      if ((locked(s, 0) && a !== s.cast[0]) || (locked(s, 1) && b !== s.cast[1])) continue
      trial.cast = [a, b, crew]
      const bill = preview(trial)
      if (!bill) continue
      if (s.week >= 10 && !s.guest && !pool.some((k) => eligible(s, k) && !bill.cast.includes(k)))
        continue
      if (!best || bill.appeal > best.appeal) best = bill
    }
  return best
}

export function balance(s: State, bill: Bill | null) {
  const shows = bill ? [...s.runs, bill] : s.runs
  const gross = shows.reduce((v, b) => v + b.income, 0)
  const cost = shows.reduce((v, b) => v + rent(s.week - b.start + 1), 0)
  return { gross, cost, net: gross - cost - 5 - (bill ? 2 : 0) }
}
function audition(s: State) {
  const remaining: Bill[] = []
  for (const run of s.runs) {
    if (s.close.includes(String(run.id))) s.discard.push(...run.cast)
    else remaining.push(run)
  }
  s.runs = remaining
  s.close = []
  s.available = s.held
  s.committed = ''
  deal(s, 0)
  s.phase = 'cast'
  s.lock++
}

/** Held cards stay at the end of the hand and never count against the call. */
function deal(s: State, seen: number) {
  let draw = s.available.slice(0, s.available.length - s.held.length)
  while (seen < 2 && (s.pile.length || s.discard.length)) {
    if (!s.pile.length) {
      shuffle(s.discard, s.rng)
      s.pile = s.discard
      s.discard = []
    }
    const card = s.pile.shift()!
    draw += card
    if (s.stars.includes(card)) seen++
  }
  s.available = draw + s.held
  return seen
}

export function locked(s: State, slot: number) {
  const card = s.cast[slot]
  return !!card && !!s.committed?.includes(card)
}

export const drawsMore = (s: State, id: string) =>
  isRep(s) &&
  !!id &&
  s.stars.includes(id) &&
  !s.held.includes(id) &&
  !s.committed?.includes(id) &&
  s.pile.length + s.discard.length > 0

export const auditionStars = (s: State) =>
  [...s.available].filter(
    (k) => s.stars.includes(k) && !s.held.includes(k) && !(isRep(s) && s.cast.includes(k)),
  )

/** Resolve an automatic cast in the same order as two individual picks.
 * If the first star exhausts the deck the second role stays editable. */
function refill(s: State) {
  const stars = s.cast.filter((k) => drawsMore(s, k))
  if (!stars.length) return
  let seen = auditionStars(s).length + stars.length
  for (const id of stars) {
    if (!s.pile.length && !s.discard.length) break
    seen = deal(s, seen - 1)
    s.committed = (s.committed ?? '') + id
  }
  s.lock++
}
function settle(s: State, cue?: Cue) {
  const bill = preview(s)
  check(s.script === -1 || bill, 'Fill all three roles or clear this production.')
  check(!bill || s.cash >= 2, 'Opening costs £2 before receipts.')
  // Saves from before the scrapbook may have running shows but no playbill.
  s.history ??= [...s.runs]
  const { gross, cost, net } = balance(s, bill)
  if (bill && cue) bill.direction = direction(s, bill, cue)
  else if (bill && s.phase === 'direct') {
    bill.direction = {
      cue: performance(bill),
      promoted: bill.sold && !s.stars.includes(bill.cast[0]!),
      reward: 'none',
      amount: 0,
    }
  }
  const bonus = bill?.direction
  const encore = bonus?.reward === 'encore' ? bonus.amount : 0
  const ovation = bonus?.reward === 'ovation' ? bonus.amount : 0
  if (bill) {
    s.runs.push(bill)
    s.history.push(bill)
    s.used.push(bill.id)
    for (const c of bill.cast) s.available = s.available.replace(c, '')
    if (bill.sold && !s.stars.includes(bill.cast[0]!)) s.stars += bill.cast[0]
  }
  s.lock++
  if (s.week >= 10) {
    if (s.runs.length !== 3 || s.runs.some((r) => !r.sold)) {
      const missing = houses.filter((_, i) => !runAt(s, i)?.sold)
      s.result = `Week ${s.week} required a sellout at ${missing.join(' and ')}.`
      return
    }
    if (!s.guest) {
      s.result = `Week ${s.week} needed a guest with ${roles[guestRole(s)]} 2 or higher.`
      return
    }
    check(
      s.available.includes(s.guest) && eligible(s, s.guest),
      'Choose a qualified guest outside the cast.',
    )
    s.guests += s.guest
    s.available = s.available.replace(s.guest, '')
    s.nights = [...(s.nights ?? []), houses.map((_, i) => review(runAt(s, i)!))]
  }
  const reviews = sum(s.runs.map(review))
  const points = isRep(s)
    ? reviews * (s.week >= 10 ? REP.festival : 1) + ovation
    : s.week >= 10
      ? reviews
      : 0
  if (isRep(s)) s.weekly = [...s.weekly, points]
  s.cash += net + encore
  s.last = `Receipts £${gross} · Extensions £${cost} · Overhead £5${bill ? ' · Opening £2' : ''}`
  if (encore) s.last += ` · ${bill?.sold ? 'Encore' : 'Collection'} +£${encore}`
  s.editions = [
    ...(s.editions ?? []),
    {
      week: s.week,
      productions: s.runs.map((b) => b.id),
      guest: s.guest,
      cash: s.cash,
      accounts: s.last,
      points,
    },
  ]
  s.log.push(
    `Week ${s.week} · ${bill ? scripts[bill.id]!.name + ' opened at ' + bill.appeal + ' appeal' : 'No premiere'}${s.guest ? ' · Guest ' + names[s.guest] : ''}. ${s.last}. Balance £${s.cash}.`,
  )
  if (bill && cue && bonus) {
    const focus = names[bill.cast[bonus.cue === 'lead' ? 0 : 1]!]
    const reward =
      bonus.reward === 'notice'
        ? specialNotices[scripts[bill.id]!.lead]
        : ovation
          ? '+' + ovation + ' critics’ stars'
          : ''
    s.log.push(`Spotlight · ${focus}${reward ? ' · ' + reward : ''}.`)
  }
  s.held = ''
  s.script = -1
  s.cast = ['', '', '']
  s.committed = ''
  s.guest = ''
  s.slot = 0
  if (s.cash < 0) s.result = `The company fell £${-s.cash} short in week ${s.week}.`
  else if (s.week === 12) {
    s.won = true
    s.result = `Nine festival sellouts and ${acclaim(s)} critics' stars ${isRep(s) ? 'across the season' : 'at the festival'}. ${[...s.guests].map((k) => names[k]).join(', ')} took the guest bills. You finished with £${s.cash}.`
  } else s.phase = 'prepare'
}
export function step(s: State, action: string) {
  check(!s.result, 'The season has ended.')
  const [verb, arg = ''] = action.split(':'),
    i = Number(arg)
  if (s.phase === 'close') {
    if (verb === 'close' && String(i) === arg && s.runs.some((b) => b.id === i))
      return toggle(s.close, arg, 3)
    if (verb === 'call') return audition(s)
  } else if (s.phase === 'cast') {
    if (verb === 'pass' && s.committed) {
      s.script = -1
      s.cast = ['', '', '']
      s.committed = ''
      return settle(s)
    }
    if (verb === 'script') {
      check(!s.committed, 'A star has committed to this show.')
      const p = scripts[i]
      check(
        i === -1 || (p && !s.used.includes(i) && !runAt(s, p.house) && s.cash >= 2),
        'This production is unavailable.',
      )
      s.script = i
      s.slot = 0
      s.cast = ['', '', '']
      return
    }
    if (verb === 'slot' && [0, 1, 2].includes(i)) {
      s.slot = i
      return
    }
    if (verb === 'suggest') {
      const bill = bestCast(s, s.script)
      check(bill, 'No complete cast is available.')
      s.cast = [...bill.cast]
      refill(s)
      s.slot = s.cast.findIndex((_, slot) => !locked(s, slot))
      return
    }
    if (verb === 'pick' || verb === 'clear') check(!locked(s, s.slot), 'This star is committed.')
    if (verb === 'pick') {
      check(
        arg.length === 1 && fits(s, arg, s.slot) && !s.cast.includes(arg) && s.guest !== arg,
        'That role needs another card.',
      )
      s.cast[s.slot] = arg
      refill(s)
      const next = s.cast.indexOf('')
      if (next >= 0) s.slot = next
      else if (locked(s, s.slot)) s.slot = s.cast.findIndex((_, slot) => !locked(s, slot))
      return
    }
    if (verb === 'clear') {
      s.cast[s.slot] = ''
      return
    }
    if (verb === 'guest') {
      check(
        arg.length === 1 && s.available.includes(arg) && eligible(s, arg) && !s.cast.includes(arg),
        'Choose an unused eligible guest.',
      )
      s.guest = s.guest === arg ? '' : arg
      return
    }
    if (verb === 'raise') {
      const bill = preview(s)
      check(bill && s.cash >= 2, 'Choose a complete cast and pay £2 to open.')
      if (s.week >= 10) {
        check(
          s.runs.length === 2 && s.runs.every((b) => b.sold) && bill.sold,
          'Three sellouts required.',
        )
        check(
          s.available.includes(s.guest) && eligible(s, s.guest) && !s.cast.includes(s.guest),
          'Choose a guest.',
        )
      }
      s.phase = 'direct'
      s.lock++
      return
    }
    // Passing and the original, undirected replay / simulation controls.
    if (verb === 'settle') return settle(s)
  } else if (s.phase === 'direct') {
    if (verb === 'curtain') return settle(s)
    check(verb === 'cue' && (arg === 'lead' || arg === 'support'), 'Lower the curtain.')
    return settle(s, arg)
  } else if (s.phase === 'prepare') {
    if (verb === 'hire') {
      check(
        arg.length === 1 && market(s).includes(arg) && s.cash >= fees[arg]!,
        'Unaffordable hire.',
      )
      s.hire = s.hire === arg ? '' : arg
      return
    }
    if (verb === 'hold' && arg.length === 1 && s.available.includes(arg)) {
      const keep = [...s.reserve]
      toggle(keep, arg, 2)
      check(
        s.mode !== 'one' || keep.filter((v) => s.stars.includes(v)).length <= 1,
        'Only one star may rehearse.',
      )
      s.reserve = keep
      return
    }
    if (verb === 'advance') {
      const leaving = departures(s)
      if (s.hire) {
        s.cash -= fees[s.hire]!
        s.agency = s.agency.replace(s.hire, '')
        s.offers = s.offers.replace(s.hire, '')
        s.pile.unshift(s.hire)
      }
      if (isRep(s)) {
        // Only this week's marked offers rotate. Signing one spares the newer cards.
        const standing = [...s.agency].filter((k) => REP.standing.includes(k)).join('')
        let queue = [...s.agency].filter((k) => !REP.standing.includes(k)).join('')
        for (const id of leaving) {
          if (id === s.hire) continue
          queue += id
          s.offers = s.offers.replace(id, '')
        }
        const fill = REP.offers - s.offers.length
        s.offers += queue.slice(0, fill)
        s.agency = standing + queue.slice(fill)
      }
      s.held = s.reserve.join('')
      s.discard.push(...[...s.available].filter((v) => !s.held.includes(v)).sort())
      s.log.push(
        `Rehearsal · ${s.reserve.map((c) => names[c]).join(', ') || 'Empty'}${s.hire ? ' · Signed ' + names[s.hire] + ' for £' + fees[s.hire] : ''}.`,
      )
      s.reserve = []
      s.available = ''
      s.hire = ''
      s.week++
      s.phase = 'close'
      s.lock++
      return
    }
  }
  throw new Error('This choice is unavailable.')
}
