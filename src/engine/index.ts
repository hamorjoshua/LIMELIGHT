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
}
export const fees: Record<string, number> = { T: 4, I: 3, J: 4, V: 4, W: 5 }
export const houses = ['Lantern', 'Lyric', 'Crown']
export const scripts = [
  { name: 'The Honest Thief', house: 0, lead: 1, support: 0, crew: 'H', target: 6 },
  { name: 'The Wrong Door', house: 0, lead: 0, support: 0, crew: 'H', target: 6 },
  { name: 'The Night Ferry', house: 1, lead: 2, support: 0, crew: 'P', target: 7 },
  { name: 'The Last Bell', house: 1, lead: 2, support: 1, crew: 'P', target: 7 },
  { name: 'A Winter Will', house: 2, lead: 1, support: 1, crew: 'T', target: 8 },
  { name: 'The Velvet Mask', house: 2, lead: 1, support: 0, crew: 'T', target: 8 },
]
export type Bill = {
  id: number
  cast: string
  start: number
  appeal: number
  income: number
  sold: boolean
}
export function initial(seed: number, mode = 'standard') {
  return {
    ...base(seed, mode),
    week: 1,
    cash: 23,
    phase: 'close',
    stars: 'RBF',
    pile: [...'AHRKBPDFE'],
    discard: [] as string[],
    held: '',
    available: '',
    used: [] as number[],
    runs: [] as Bill[],
    history: [] as Bill[],
    nights: [] as number[][],
    guests: '',
    agency: 'TIJVW',
    close: [] as string[],
    script: -1,
    cast: ['', '', ''],
    slot: 0,
    guest: '',
    reserve: [] as string[],
    hire: '',
    last: '',
  }
}
export type State = ReturnType<typeof initial>
export const rent = (age: number) => (age * (age - 1)) / 2
/** Critics' stars, 1–5. Meeting the target earns three. Each point above it adds one. */
export const review = (b: Pick<Bill, 'id' | 'appeal'>) =>
  Math.max(1, Math.min(5, b.appeal - scripts[b.id]!.target + 3))
export const notices = ['', 'Panned', 'Mixed notices', 'Warm notices', 'Raves', 'A triumph']
export const acclaim = (s: State) => (s.nights ?? []).flat().reduce((a, b) => a + b, 0)
export function verdict(total: number) {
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
    ? id === p.crew || id === 'W'
    : Number(actors[id]?.[slot === 0 ? p.lead : p.support] || 0) > 0
}
export function preview(s: State): Bill | null {
  const p = scripts[s.script]
  if (!p || s.cast.some((id, i) => !fits(s, id, i)) || new Set(s.cast).size !== 3) return null
  const a = actors[s.cast[0]!]!,
    b = actors[s.cast[1]!]!
  const stars = s.cast.filter((k) => s.stars.includes(k)).length
  const appeal = Number(a[p.lead]) + Number(b[p.support]) + Number(a[3] === b[3]) + stars
  const sold = appeal >= p.target
  return {
    id: s.script,
    cast: s.cast.join(''),
    start: s.week,
    appeal,
    sold,
    income: 2 + 2 * Number(sold) + stars,
  }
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
  let seen = 0,
    draw = ''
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
  s.phase = 'cast'
  s.lock++
}
function settle(s: State) {
  const bill = preview(s)
  check(s.script === -1 || bill, 'Fill all three roles or clear this production.')
  check(!bill || s.cash >= 2, 'Opening costs £2 before receipts.')
  const { gross, cost, net } = balance(s, bill)
  if (bill) {
    s.runs.push(bill)
    s.history = [...(s.history ?? []), bill]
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
  s.cash += net
  s.last = `Receipts £${gross} · Extensions £${cost} · Overhead £5${bill ? ' · Opening £2' : ''}`
  s.log.push(
    `Week ${s.week} · ${bill ? scripts[bill.id]!.name + ' opened at ' + bill.appeal + ' appeal' : 'No premiere'}${s.guest ? ' · Guest ' + names[s.guest] : ''}. ${s.last}. Balance £${s.cash}.`,
  )
  s.held = ''
  s.script = -1
  s.cast = ['', '', '']
  s.guest = ''
  s.slot = 0
  if (s.cash < 0) s.result = `The company fell £${-s.cash} short in week ${s.week}.`
  else if (s.week === 12) {
    s.won = true
    s.result = `Nine festival sellouts and ${acclaim(s)} critics' stars. ${[...s.guests].map((k) => names[k]).join(', ')} took the guest bills. You finished with £${s.cash}.`
  } else s.phase = 'prepare'
}
export function step(s: State, action: string) {
  check(!s.result, 'The season has ended.')
  const [verb, arg = ''] = action.split(':'),
    i = Number(arg)
  if (s.phase === 'close') {
    if (verb === 'close' && s.runs.some((b) => b.id === i)) return toggle(s.close, arg, 3)
    if (verb === 'call') return audition(s)
  } else if (s.phase === 'cast') {
    if (verb === 'script') {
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
    if (verb === 'pick') {
      check(
        fits(s, arg, s.slot) && !s.cast.includes(arg) && s.guest !== arg,
        'That role needs another card.',
      )
      s.cast[s.slot] = arg
      const next = s.cast.indexOf('')
      s.slot = next < 0 ? s.slot : next
      return
    }
    if (verb === 'clear') {
      s.cast[s.slot] = ''
      return
    }
    if (verb === 'guest') {
      check(
        arg && s.available.includes(arg) && eligible(s, arg) && !s.cast.includes(arg),
        'Choose an unused eligible guest.',
      )
      s.guest = s.guest === arg ? '' : arg
      return
    }
    if (verb === 'settle') return settle(s)
  } else if (s.phase === 'prepare') {
    if (verb === 'hire') {
      check(s.agency.includes(arg) && s.cash >= fees[arg]!, 'Unaffordable hire.')
      s.hire = s.hire === arg ? '' : arg
      return
    }
    if (verb === 'hold' && arg && s.available.includes(arg)) {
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
      if (s.hire) {
        s.cash -= fees[s.hire]!
        s.agency = s.agency.replace(s.hire, '')
        s.pile.unshift(s.hire)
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
