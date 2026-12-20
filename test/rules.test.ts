import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  initial,
  step,
  preview,
  review,
  acclaim,
  market,
  departures,
  REP,
} from '../src/engine/index.ts'
const lines = JSON.parse(readFileSync(new URL('fixtures.json', import.meta.url), 'utf8'))
const titles = ['Thief', 'Door', 'Ferry', 'Bell', 'Will', 'Mask']
for (const f of lines)
  test('Cross-check the Python festival, deal ' + f.seed, () => {
    let s = initial(f.seed, f.mode)
    for (const [draw, d, cash] of f.weeks) {
      if ([4, 5, 11].includes(s.week)) step(s, 'close:' + s.runs[0]!.id)
      step(s, 'call')
      assert.equal(s.available, draw + s.held)
      if (d.cast) {
        step(s, 'script:' + titles.indexOf(d.script))
        for (const card of d.cast) step(s, 'pick:' + card)
        assert.equal(preview(s)?.sold, true)
      }
      if (d.guest) step(s, 'guest:' + d.guest)
      step(s, 'settle')
      if (!s.result) {
        if (d.hire) step(s, 'hire:' + d.hire)
        for (const c of d.hold) step(s, 'hold:' + c)
        step(s, 'advance')
      }
      assert.equal(s.cash, cash)
      s = JSON.parse(JSON.stringify(s))
    }
    if (!f.win) {
      step(s, 'close:' + s.runs[0]!.id)
      step(s, 'call')
      assert(!s.available.includes('T'))
      step(s, 'settle')
    }
    assert.equal(s.won, f.win)
    assert.ok(s.result)
  })
test('A promotion only changes subsequent productions', () => {
  const s = initial(0, 'one')
  for (const key of ['call', 'script:0', 'pick:A', 'pick:R', 'pick:H', 'settle']) step(s, key)
  assert(s.stars.includes('A'))
  assert.equal(s.runs[0]?.income, 5)
  assert.equal(s.cash, 21)
})

test('The one-star limit allows a non-star in the other rehearsal slot', () => {
  const s = initial(2, 'one')
  for (const a of ['call', 'settle', 'hold:R']) step(s, a)
  assert.throws(() => step(s, 'hold:B'), /one star/i)
  step(s, 'hold:K')
  step(s, 'advance')
  step(s, 'call')
  assert.equal(s.held, 'RK')
  assert.ok(s.available.endsWith('RK'))
})
test('A closed bill retires its script even if the same house is free', () => {
  const s = initial(3)
  for (const a of [
    'call',
    'script:0',
    'pick:A',
    'pick:R',
    'pick:H',
    'settle',
    'advance',
    'close:0',
    'call',
  ])
    step(s, a)
  assert.throws(() => step(s, 'script:0'), /unavailable/)
  step(s, 'script:1')
  assert.equal(s.script, 1)
})
test('Critics award three stars at the target and one more per point above it', () => {
  const s = initial(0)
  for (const a of ['call', 'script:0', 'pick:A', 'pick:R', 'pick:H', 'settle']) step(s, a)
  const bill = s.history[0]!
  assert.equal(bill.appeal, 8)
  assert.equal(review(bill), 5)
  assert.equal(review({ id: 4, appeal: 6 }), 1)
  assert.equal(review({ id: 4, appeal: 8 }), 3)
})
test('Each festival night records the notices of all three houses', () => {
  const f = lines.find((x: { win: boolean }) => x.win)
  let s = initial(f.seed, f.mode)
  for (const [, d] of f.weeks) {
    if ([4, 5, 11].includes(s.week)) step(s, 'close:' + s.runs[0]!.id)
    step(s, 'call')
    if (d.cast) {
      step(s, 'script:' + titles.indexOf(d.script))
      for (const card of d.cast) step(s, 'pick:' + card)
    }
    if (d.guest) step(s, 'guest:' + d.guest)
    step(s, 'settle')
    if (s.result) break
    if (d.hire) step(s, 'hire:' + d.hire)
    for (const c of d.hold) step(s, 'hold:' + c)
    step(s, 'advance')
  }
  assert.equal(s.won, true)
  assert.equal(s.nights.length, 3)
  assert.ok(s.nights.every((n) => n.length === 3 && n.every((v) => v >= 3)))
  assert.equal(
    acclaim(s),
    s.nights.flat().reduce((a, b) => a + b, 0),
  )
  assert.equal(s.history.length, s.used.length)
})
test('Repertory keeps the director on offer while four other hires rotate', () => {
  const s = initial(5, 'rep')
  assert.equal(s.cash, 26)
  assert.equal(market(s).length, 5)
  assert.ok(market(s).startsWith('T'))
  const first = departures(s)
  assert.deepEqual(first, [...s.offers.slice(0, 2)])
  for (const a of ['call', 'settle', 'advance']) step(s, a)
  for (const id of first) assert.ok(!market(s).includes(id))
  assert.ok(s.agency.endsWith(first.join('')), 'unsigned offers go to the back in order')
  assert.equal(s.offers.length, 4)
  // Signing a departing hire only sends the other marked card to the back.
  const [other, next] = departures(s)
  const rest = s.offers.slice(2)
  for (const a of ['call', 'settle', 'hire:' + next, 'advance']) step(s, a)
  assert.ok(s.pile[0] === next)
  assert.ok(s.agency.endsWith(other!))
  assert.ok(s.offers.startsWith(rest))
  assert.deepEqual([...s.agency, ...s.offers, next].sort(), [...REP.standing, ...REP.pool].sort())
})
test('Every rotating hire is offered by week nine, even if the player signs nobody', () => {
  const s = initial(35, 'rep')
  s.cash = 100
  const seen = new Set(s.offers)
  for (let i = 0; i < 8; i++) {
    for (const a of ['call', 'settle', 'advance']) step(s, a)
    for (const id of s.offers) seen.add(id)
    assert.equal(s.offers.length, 4)
    assert.equal(market(s)[0], 'T')
  }
  assert.equal(seen.size, 20)
  assert.deepEqual(seen, new Set(REP.pool))
})
test('Repertory reviews every running show each week and pays for raves', () => {
  const s = initial(0, 'rep')
  for (const a of ['call', 'script:0', 'pick:A', 'pick:R', 'pick:H', 'settle']) step(s, a)
  const bill = s.runs[0]!
  assert.equal(review(bill), 5)
  assert.equal(bill.income, 2 + 2 + 1 + 2)
  assert.deepEqual(s.weekly, [5])
  for (const a of ['advance', 'call', 'settle']) step(s, a)
  assert.deepEqual(s.weekly, [5, 5])
  assert.equal(acclaim(s), 10)
})
