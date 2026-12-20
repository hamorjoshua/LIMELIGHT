// Plays many seeded seasons with one heuristic player and reports how each rule set behaves.
// The player has a few strategy settings. `--search` tries every combination on each mode
// and reports the best, so each rule set is judged by the strongest player it allows.
//   node scripts/sim.ts [--count n] [--search] [--modes standard,rep] [--trace seed] [--direction lead|support|none]
import { parseArgs } from 'node:util'
import {
  initial,
  step,
  actors,
  crewOf,
  scripts,
  rent,
  review,
  runAt,
  market,
  signed,
  fees,
  acclaim,
  guestRole,
  isRep,
  preview,
  type Cue,
  type State,
} from '../src/engine/index.ts'

export type Policy = {
  direction?: Cue // omit to replay the original undirected policy
  festival: [number, number, number] // Lantern, Lyric, Crown: when the festival run may open
  slack: number // keep an early run while its fee exceeds its takings by at most this much
  reserve: number // cash kept back after any hire before week 9
  hireFrom: number // first week to sign the actors the festival needs
  extras: boolean // in Repertory, sign extra hires when rich
}
const other = (i: number) => (i % 2 ? i - 1 : i + 1)
const rating = (id: string, role: number) => Number(actors[id]?.[role] || 0)
const total = (id: string) => (actors[id] ? rating(id, 0) + rating(id, 1) + rating(id, 2) : 0)
const roleFor = (week: number) => [1, 2, 0][week - 10] ?? -1

export function player(P: Policy) {
  const keeper = (r: { id: number; start: number }) => r.start >= P.festival[scripts[r.id]!.house]!
  function closures(s: State) {
    for (const r of s.runs) {
      if (s.week >= 10 || keeper(r)) continue
      const h = scripts[r.id]!.house
      const fee = rent(s.week - r.start + 1)
      if (s.week >= P.festival[h]! || fee > r.income + P.slack) step(s, 'close:' + r.id)
    }
  }
  function pickGuest(s: State, busy: string[]) {
    const role = guestRole(s)
    const later = [roleFor(s.week + 1), roleFor(s.week + 2)].filter((r) => r >= 0)
    const uses = (k: string) => later.filter((r) => rating(k, r) >= 2).length
    return (
      [...s.available]
        .filter((k) => !busy.includes(k) && rating(k, role) >= 2)
        .sort((x, y) => uses(x) - uses(y))[0] ?? ''
    )
  }
  type Option = { script: number; cast: string; appeal: number; guest: string }
  function options(s: State) {
    const out: Option[] = []
    const pool = [...s.available]
    for (const [i, p] of scripts.entries()) {
      if (s.used.includes(i) || runAt(s, p.house)) continue
      const window = P.festival[p.house]!
      // The house's final script waits for its festival window, and an early run needs two weeks.
      if (s.week < window && (s.used.includes(other(i)) || window - s.week < 2)) continue
      // In festival weeks, only open what completes the bill.
      if (s.week >= 10 && s.runs.length !== 2) continue
      for (const a of pool)
        for (const b of pool) {
          if (a === b || !rating(a, p.lead) || !rating(b, p.support)) continue
          for (const c of pool) {
            if (c === a || c === b || !(crewOf[c] === p.crew || crewOf[c] === '*')) continue
            const { appeal } = preview({ ...s, script: i, cast: [a, b, c] })!
            if (appeal < p.target) continue
            const guest = s.week >= 10 ? pickGuest(s, [a, b, c]) : ''
            if (s.week >= 10 && !guest) continue
            out.push({ script: i, cast: a + b + c, appeal, guest })
          }
        }
    }
    // Festival runs first, the Crown before the Lyric before the Lantern, then the best notices.
    return out.sort(
      (x, y) =>
        Number(keeper({ id: y.script, start: s.week })) -
          Number(keeper({ id: x.script, start: s.week })) ||
        scripts[y.script]!.house - scripts[x.script]!.house ||
        review({ id: y.script, appeal: y.appeal }) - review({ id: x.script, appeal: x.appeal }),
    )
  }
  function perform(s: State) {
    if (P.direction && s.script >= 0) {
      step(s, 'raise')
      step(s, 'cue:' + P.direction)
    } else step(s, 'settle')
  }
  function cast(s: State) {
    if (s.cash >= 2)
      for (const o of options(s)) {
        const trial = structuredClone(s)
        step(trial, 'script:' + o.script)
        for (const k of o.cast) step(trial, 'pick:' + k)
        if (o.guest) step(trial, 'guest:' + o.guest)
        const test = structuredClone(trial)
        if (P.direction && test.week >= 10 && test.runs.some((r) => !r.sold)) continue
        perform(test)
        if (test.result && !test.won) continue // never open into bankruptcy
        Object.assign(s, trial)
        return
      }
    if (s.week >= 10) {
      const g = pickGuest(s, [])
      if (g) step(s, 'guest:' + g)
    }
  }
  function prepare(s: State) {
    const mine = signed(s)
    const crown = mine.includes('T') || mine.includes('W')
    const need = Math.max(0, 2 - [...mine].filter((k) => actors[k]).length)
    const reserve = s.week >= 9 ? 0 : P.reserve
    const offers = [...market(s)].filter((k) => s.cash - fees[k]! >= reserve)
    let hire = ''
    if (!crown)
      hire = offers.filter((k) => 'TW'.includes(k)).sort((a, b) => fees[a]! - fees[b]!)[0] ?? ''
    if (!hire && need && s.week >= P.hireFrom)
      hire = offers.filter((k) => actors[k]).sort((a, b) => total(b) - total(a))[0] ?? ''
    if (!hire && P.extras && isRep(s) && s.cash >= 16)
      hire =
        offers
          .filter((k) => 'SQ'.includes(k) || total(k) >= 6)
          .sort((a, b) => fees[a]! - fees[b]!)[0] ?? ''
    if (hire) step(s, 'hire:' + hire)

    // Hold crew for houses about to need a festival run, then stars, then next week's guest.
    const open = [2, 1, 0].filter((h) => {
      const r = runAt(s, h)
      return !r || (!keeper(r) && s.week + 1 >= P.festival[h]!)
    })
    const crewNeed = open.map((h) => scripts[h * 2]!.crew)
    const next = roleFor(s.week + 1)
    const value = (k: string) =>
      (crewOf[k] && crewNeed.includes(crewOf[k]!) ? 20 - crewNeed.indexOf(crewOf[k]!) : 0) +
      (crewOf[k] === '*' && crewNeed.length ? 15 : 0) +
      (s.stars.includes(k) ? 8 + total(k) : 0) +
      (next >= 0 && rating(k, next) >= 2 ? 9 : 0) +
      total(k) / 3
    for (const k of [...s.available].sort((a, b) => value(b) - value(a)).slice(0, 2))
      step(s, 'hold:' + k)
    step(s, 'advance')
  }
  /** `until` stops a season just before settlement, for inspection. */
  return function play(seed: number, mode: string, until?: (s: State) => boolean) {
    const s = initial(seed, mode)
    let lit = 0
    while (!s.result) {
      closures(s)
      step(s, 'call')
      cast(s)
      if (until?.(s)) break
      perform(s)
      lit += s.runs.length
      if (!s.result) prepare(s)
    }
    return { s, lit }
  }
}

export function measure(P: Policy, mode: string, seeds: number, from = 0) {
  const play = player(P)
  let wins = 0,
    lit = 0,
    drawn = 0,
    calls = 0
  const scores: number[] = [],
    early: number[] = []
  const losses: Record<string, number> = {}
  for (let seed = from; seed < from + seeds; seed++) {
    const r = play(seed, mode, (s) => {
      drawn += s.available.length - s.held.length
      calls++
      return false
    })
    lit += r.lit
    if (r.s.won) {
      wins++
      scores.push(acclaim(r.s))
      if (isRep(r.s)) early.push(r.s.weekly.slice(0, 9).reduce((a, b) => a + b, 0))
    } else {
      const key = `week ${r.s.week}: ${r.s.result.replace(/£\d+/, '£n').replace(/Week \d+ /, '')}`
      losses[key] = (losses[key] || 0) + 1
    }
  }
  return {
    wins,
    seeds,
    lit: lit / seeds,
    dealt: drawn / calls,
    scores: scores.sort((a, b) => a - b),
    early,
    losses,
  }
}

function grid(): Policy[] {
  const out: Policy[] = []
  for (const crown of [6, 7, 8])
    for (const lyric of [8, 9])
      for (const lantern of [9, 10])
        for (const slack of [0, 2, 4])
          for (const reserve of [3, 7, 11])
            for (const hireFrom of [3, 6, 8])
              for (const extras of [false, true])
                out.push({ festival: [lantern, lyric, crown], slack, reserve, hireFrom, extras })
  return out
}
export const DEFAULT: Policy = {
  festival: [10, 9, 7],
  slack: 2,
  reserve: 7,
  hireFrom: 6,
  extras: false,
}

function report(mode: string, P: Policy, r: ReturnType<typeof measure>) {
  const q = (f: number) => r.scores[Math.floor(f * (r.scores.length - 1))]
  console.log(`\n${mode}: ${r.wins}/${r.seeds} wins (${((100 * r.wins) / r.seeds).toFixed(1)}%)`)
  console.log(`  policy ${JSON.stringify(P)}`)
  console.log(`  lit house-weeks per season ${r.lit.toFixed(1)} of 36`)
  console.log(`  fresh cards per audition ${r.dealt.toFixed(2)}`)
  if (r.scores.length)
    console.log(
      `  score among wins: min ${q(0)} · p10 ${q(0.1)} · median ${q(0.5)} · p90 ${q(0.9)} · max ${q(1)}`,
    )
  if (r.early.length)
    console.log(
      `  weeks 1–9 share of score ${Math.round((100 * r.early.reduce((a, b) => a + b, 0)) / r.scores.reduce((a, b) => a + b, 0))}%`,
    )
  for (const [k, v] of Object.entries(r.losses)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5))
    console.log(`  ${v} × ${k}`)
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      count: { type: 'string', default: '2000' },
      search: { type: 'boolean', default: false },
      modes: { type: 'string', default: 'standard,rep' },
      trace: { type: 'string' },
      direction: { type: 'string', default: 'none' },
    },
  })
  const cue = values.direction
  if (cue !== 'none' && cue !== 'lead' && cue !== 'support')
    throw new Error('Use --direction lead, support or none.')
  const direction = cue === 'none' ? undefined : cue
  const modes = values.modes.split(',')
  if (values.trace) {
    const { s } = player({ ...DEFAULT, direction })(Number(values.trace), modes[0]!)
    console.log(s.log.join('\n') + '\n' + s.result)
  } else
    for (const mode of modes) {
      let P: Policy = { ...DEFAULT, direction }
      if (values.search) {
        // Tune on seeds 10,000+ and report on fresh seeds, so the result is not overfitted.
        let best = -1
        for (const p of grid()) {
          p.direction = direction
          const w = measure(p, mode, 300, 10000).wins
          if (w > best) [best, P] = [w, p]
        }
      }
      report(mode, P, measure(P, mode, Number(values.count)))
    }
}
