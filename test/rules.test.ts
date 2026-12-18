import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initial, step, preview } from '../src/engine/index.ts'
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
