import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  departures,
  initial,
  market,
  preview,
  signed,
  step,
  type State,
} from '../src/engine/index.ts'

function play(s: State, ...actions: string[]) {
  for (const action of actions) step(s, action)
  return s
}

test('Casting Bea and Rose brings the pianist into the first Night Ferry audition', () => {
  const s = play(initial(0, 'rep'), 'call', 'script:2')
  assert.equal(s.available, 'AHRKB')
  const before = s.lock
  step(s, 'pick:B')
  assert.equal(s.available, 'AHRKBPDF')
  assert.ok(s.lock > before)
  const resumed: State = JSON.parse(JSON.stringify(s))
  for (const action of ['script:-1', 'script:0', 'script:2']) {
    assert.throws(() => step(resumed, action))
  }
  step(resumed, 'pick:R')
  assert.ok(resumed.lock > s.lock)
  assert.equal(resumed.available, 'AHRKBPDFE')
  for (const [slot, replacement] of ['K', 'D'].entries()) {
    for (const action of ['clear', 'pick:' + replacement]) {
      assert.throws(() => play(structuredClone(resumed), 'slot:' + slot, action))
    }
  }
  play(resumed, 'pick:P', 'raise', 'curtain')
  assert.equal(resumed.runs[0]?.cast, 'BRP')
  assert.equal(resumed.available, 'AHKDFE')
})

test('Suggestions deal for new stars and respect a lower-rated committed lead', () => {
  const s = play(initial(1, 'rep'), 'call', 'script:0', 'pick:B')
  const before = s.lock
  step(s, 'suggest')
  assert.equal(preview(s)?.cast, 'BRH')
  assert.equal(s.available, 'AHRKBPDFE')
  assert.ok(s.lock > before)
})

test('A held star stays outside the count, even when a new draw crosses a shuffle', () => {
  const s = initial(7, 'rep')
  s.held = 'AK'
  s.stars += 'A'
  s.pile = [...'RBH']
  s.discard = [...'PDFE']
  play(s, 'call', 'script:0')
  const before = structuredClone(s)
  step(s, 'pick:A')
  assert.equal(s.available, 'RBAK')
  assert.equal(s.lock, before.lock)
  assert.deepEqual(s.rng, before.rng)
  step(s, 'pick:R')
  assert.match(s.available, /^RBH[PDE]*FAK$/)
  assert.equal(s.discard.length, 0)
  assert.deepEqual([...s.available, ...s.pile].sort(), [...'AHRKBPDFE'].sort())
  assert.deepEqual(play(JSON.parse(JSON.stringify(before)), 'pick:A', 'pick:R'), s)
})

test('A star is reversible if there are no more cards to reveal', () => {
  const s = initial(2, 'rep')
  s.pile = [...'RB']
  play(s, 'call', 'script:0')
  const before = s.lock
  play(s, 'pick:B', 'slot:0', 'clear', 'script:-1')
  assert.equal(s.lock, before)
  assert.equal(s.available, 'RB')
})

test('Auto-casting stops locking roles when the first star draws the last card', () => {
  const s = initial(0, 'rep')
  s.pile = [...'HBRK']
  play(s, 'call', 'script:0', 'suggest')
  assert.equal(s.cast.join(''), 'BRH')
  assert.equal(s.available, 'HBRK')
  play(s, 'slot:1', 'clear', 'pick:K')
  assert.equal(s.cast.join(''), 'BKH')
  assert.throws(() => play(s, 'slot:0', 'clear'))
})

test('Choosing a festival guest does not deal or commit the guest', () => {
  const s = initial(8, 'rep')
  s.week = 10
  play(s, 'call')
  const snapshot = structuredClone(s)
  play(s, 'guest:B', 'guest:B')
  assert.deepEqual(s, snapshot)
})

test('Celia, Una and Yves cost £4 and arrive without star billing', () => {
  for (const id of 'CUY') {
    const s = play(initial(73, 'rep'), 'call', 'settle')
    assert.ok(market(s).includes(id))
    const cash = s.cash
    play(s, 'hire:' + id, 'advance')
    assert.equal(s.cash, cash - 4)
    assert.equal(signed(s), id)
    assert.equal(s.pile[0], id)
    assert.ok(!s.stars.includes(id))
  }
})

test('All six added hires appear on deal 5489 and only Lin arrives with star billing', () => {
  for (const [id, fee] of Object.entries({ p: 3, h: 2, z: 2, l: 6, g: 3, b: 5 })) {
    const s = play(initial(5489, 'rep'), 'call', 'settle')
    if (!market(s).includes(id)) play(s, 'advance', 'call', 'settle')
    assert.ok(market(s).includes(id))
    const cash = s.cash
    play(s, 'hire:' + id, 'advance', 'call')
    assert.equal(s.cash, cash - fee)
    assert.equal(signed(s), id)
    assert.equal(s.available[0], id)
    assert.equal(s.stars.includes(id), id === 'l')
  }
})

test('Hiring Lin after The Night Ferry lets her draw the missing stagehand for The Honest Thief', () => {
  const s = play(initial(5489, 'rep'), 'call', 'script:2', 'pick:B', 'pick:R', 'pick:P')
  play(s, 'raise', 'curtain')
  assert.equal(s.offers, 'gbpl')
  play(s, 'hold:A', 'hold:D', 'hire:l', 'advance', 'call', 'script:0')
  assert.equal(s.available, 'lEFAD')
  step(s, 'pick:l')
  assert.equal(s.committed, 'l')
  assert.equal(s.available, 'lEFHKAD')
  play(s, 'pick:D', 'pick:H', 'raise', 'curtain')
  assert.equal(s.offers, 'phzQ')
  assert.equal(s.runs[1]?.cast, 'lDH')
})

test('A saved 14-hire queue keeps its weekly single rotation', () => {
  const s = JSON.parse(JSON.stringify(initial(0, 'rep')))
  delete s.rotation
  s.hires = 'TIJVWLMNOGSQCUY'
  s.offers = 'UYMC'
  s.agency = 'TIJVWLNOGSQ'
  s.stars = 'RBFG'
  assert.deepEqual(departures(s), ['U'])
  play(s, 'call', 'settle', 'advance')
  assert.equal(s.offers, 'YMCI')
  assert.equal(signed(s), '')
})

test('Saves from the previous agency do not treat absent actors as signed', () => {
  const s = initial(0, 'rep')
  const old = JSON.parse(JSON.stringify(s))
  delete old.hires
  delete old.committed
  delete old.rotation
  old.agency = old.agency.replace(/[CUYphzlgb]/g, '')
  old.offers = old.offers.replace(/[CUYphzlgb]/g, '')
  assert.equal(signed(old), '')
  play(old, 'call', 'script:2', 'pick:B')
  assert.equal(old.available, 'AHRKBPDF')
})

test('Passing after an incomplete commitment ends casting without spending the opening fee', () => {
  const s = play(initial(3, 'rep'), 'call', 'script:4', 'pick:B')
  const cash = s.cash
  step(s, 'pass')
  assert.equal(s.phase, 'prepare')
  assert.equal(s.cash, cash - 5)
  assert.equal(s.used.length, 0)
  assert.equal(s.available, 'AHRKBPDF')
  assert.throws(() => step(s, 'script:0'))
  play(s, 'advance', 'call', 'script:0')
  assert.deepEqual([...s.available, ...s.pile, ...s.discard].sort(), [...'AHRKBPDFE'].sort())
})

test('Both classic auditions still stop after two newly drawn stars', () => {
  for (const mode of ['standard', 'one']) {
    const s = play(initial(4, mode), 'call', 'script:2', 'pick:B', 'pick:R')
    assert.equal(s.available, 'AHRKB')
    assert.deepEqual(s.pile, [...'PDFE'])
    step(s, 'script:-1')
  }
})
