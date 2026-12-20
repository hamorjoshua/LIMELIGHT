import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  acclaim,
  bestCast,
  clipping,
  direction,
  initial,
  preview,
  review,
  scripts,
  step,
  type State,
} from '../src/engine/index.ts'
import { plays } from '../src/ui/plays.ts'
import { player, DEFAULT } from '../scripts/sim.ts'

function act(s: State, ...actions: string[]) {
  for (const action of actions) step(s, action)
  return s
}

test('The curtain locks the cast, survives a reload, and settles exactly once', () => {
  const s = act(initial(0, 'rep'), 'call', 'script:0')
  assert.throws(() => step(s, 'raise'))
  assert.equal(s.phase, 'cast')
  assert.equal(bestCast(s, 0)?.cast, 'ARH')
  act(s, 'suggest', 'raise')
  assert.equal(s.phase, 'direct')
  assert.equal(s.history.length, 0)
  assert.equal(s.cash, 26)
  const saved = JSON.stringify(s)
  for (const illegal of ['guest:A', 'settle', 'clear', 'advance', 'cue:crew', 'script:-1']) {
    assert.throws(() => step(s, illegal))
    assert.equal(JSON.stringify(s), saved)
  }
  const lead = act(JSON.parse(saved), 'cue:lead')
  const support = act(JSON.parse(saved), 'cue:support')
  for (const night of [lead, support]) {
    assert.throws(() => step(night, 'cue:support'))
    assert.equal(night.phase, 'prepare')
    assert.equal(night.history.length, 1)
    assert.equal(night.editions.length, 1)
    assert.equal(night.editions[0]?.cash, night.cash)
    assert.equal(night.runs[0]?.income, 7)
    assert.equal(night.history[0]?.direction?.promoted, true)
    assert.equal(acclaim(night), 5)
    assert.deepEqual(night.rng, s.rng)
  }
  assert.equal(lead.cash, 26)
  assert.equal(support.cash, 28)
  assert.equal(clipping(support, 'A', 1), undefined)
  assert.equal(clipping(lead, 'A', 1)?.id, 0)
  act(support, 'advance', 'call', 'settle')
  assert.equal(support.cash, 29, 'the £2 encore never recurs')
  assert.equal(support.editions[0]?.cash, 28)
})

test('Only the matching actor, genre and role can spend a notice, never a preview', () => {
  const s = act(
    initial(0, 'rep'),
    'call',
    'script:0',
    'suggest',
    'raise',
    'cue:lead',
    'hire:T',
    'advance',
    'close:0',
    'call',
  )
  // An exhausted deck keeps these test casts reversible while we compare scripts.
  s.available = 'AEFTP'
  s.pile = []
  s.discard = []
  act(s, 'script:3', 'pick:E', 'pick:A', 'pick:P')
  assert.equal(preview(s)?.redeemed, undefined)
  act(s, 'script:4', 'pick:F', 'pick:E', 'pick:T')
  assert.equal(preview(s)?.redeemed, undefined)
  act(s, 'slot:0', 'pick:A')
  assert.equal(preview(s)?.appeal, 8, '3 + 2 + school + billing + notice')
  assert.equal(preview(s)?.redeemed, 0)
  assert.equal(clipping(s, 'A', 1)?.id, 0)
  const saved = JSON.parse(JSON.stringify(act(s, 'raise')))
  act(saved, 'cue:support')
  assert.equal(saved.runs[0].sold, true)
  assert.equal(saved.history[1].redeemed, 0)
  assert.equal(clipping(saved, 'A', 1), undefined)
  assert.equal(saved.history[0].income, 7)
})

test('The last script of a kind awards points once, outside festival doubling', () => {
  const s = act(initial(1, 'rep'), 'call', 'script:1', 'suggest')
  const bill = preview(s)!
  assert.equal(direction(s, bill, 'lead').reward, 'ovation')
  act(s, 'raise', 'cue:lead')
  assert.equal(acclaim(s), review(bill) + 2)
  act(s, 'advance', 'call', 'settle')
  assert.equal(acclaim(s), review(bill) * 2 + 2)
  const { s: win } = player({ ...DEFAULT, direction: 'lead' })(0, 'rep')
  assert.ok(win.won)
  assert.equal(win.editions.length, 12)
  for (const e of win.editions.slice(-3)) {
    const opening = win.history.find((b) => b.start === e.week)?.direction
    const base = win.nights[e.week - 10]!.reduce((x, y) => x + y, 0)
    assert.equal(e.points, 2 * base + (opening?.reward === 'ovation' ? opening.amount : 0))
  }
  assert.equal(
    acclaim(win),
    win.editions.reduce((n, e) => n + e.points, 0),
  )
})

test('Failed festival bills cannot open a choice or award cash, points or a clipping', () => {
  const s = act(initial(0, 'rep'), 'call', 'script:0', 'suggest')
  s.week = 10
  s.weekly = [3, 4, 5]
  assert.throws(() => step(s, 'raise'), /sellout/)
  assert.throws(() => step(s, 'cue:lead'))
  step(s, 'settle')
  assert.match(s.result, /Lyric and Crown/)
  assert.equal(s.cash, 26)
  assert.equal(acclaim(s), 0)
  assert.equal(s.editions.length, 0)
  assert.equal(clipping(s, 'A', 1), undefined)
})

test('The guest stays available when suggesting a festival cast', () => {
  const s = act(initial(0, 'rep'), 'call')
  s.week = 10
  s.available = 'ARH'
  assert.equal(bestCast(s, 0), undefined)
  s.available += 'E'
  act(s, 'guest:E', 'script:0', 'suggest')
  assert.equal(s.cast.join(''), 'ARH')
  assert.equal(s.guest, 'E')
})

test('Both classic modes keep their replay economy and require no new fields on old saves', () => {
  for (const mode of ['standard', 'one']) {
    const base = act(initial(0, mode), 'call', 'script:0', 'suggest')
    const expected = act(structuredClone(base), 'settle')
    for (const cue of ['lead', 'support']) {
      const old = JSON.parse(JSON.stringify(base))
      delete old.editions
      act(old, 'raise', 'cue:' + cue)
      assert.equal(old.cash, expected.cash)
      assert.equal(old.stars, expected.stars)
      assert.equal(old.editions[0].points, 0)
      assert.equal(old.history[0].direction.reward, 'none')
      assert.deepEqual(old.rng, expected.rng)
    }
  }
})

test('All scripts have two distinct endings and playable stage directions', () => {
  assert.equal(plays.length, scripts.length)
  for (const [i, play] of plays.entries()) {
    assert.notDeepEqual(play.lead.lines, play.support.lines)
    for (const cue of ['lead', 'support'] as const) {
      assert.ok(play[cue].chemistry && play[cue].review && play[cue].return)
      const s = act(initial(3, 'rep'), 'call')
      s.available = 'ARKBDEFTHP'
      act(s, 'script:' + i, 'suggest', 'raise', 'cue:' + cue)
      assert.equal(s.history[0]?.direction?.cue, cue)
    }
  }
})

test('Established leads receive points instead of another breakthrough', () => {
  const s = act(initial(1, 'rep'), 'call', 'script:0', 'pick:R', 'pick:B', 'pick:H')
  const d = direction(s, preview(s)!, 'lead')
  assert.equal(d.promoted, false)
  assert.equal(d.reward, 'ovation')
})

test('An encore can cover a shortfall before insolvency is checked', () => {
  const s = act(initial(3, 'rep'), 'call', 'script:0', 'pick:A', 'pick:B', 'pick:H', 'raise')
  // The ageing second run nets −£5. This opening leaves the company £1 short.
  s.week = 6
  s.runs = [{ id: 2, start: 2, cast: 'KDP', income: 5, appeal: 8, sold: true }]
  s.cash = 6
  const other = structuredClone(s)
  act(other, 'cue:lead')
  assert.equal(other.cash, -1)
  assert.equal(acclaim(other), 0)
  act(s, 'cue:support')
  assert.equal(s.cash, 0)
  assert.equal(s.result, '')
})
