import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, performance, preview, step } from '../src/engine/index.ts'

// The Honest Thief compares the lead's Drama against the supporting actor's Comedy.
for (const [cast, cue, promoted] of [
  ['ARH', 'lead', true], // 3 vs 3, even though Rose already has star billing
  ['ABH', 'lead', true], // 3 vs 1
  ['BRH', 'support', false], // 2 vs 3
  ['RKH', 'support', false], // 1 vs 2, below target
] as const) {
  test(`The cast ${cast} gives the ${cue} the last exchange without changing the season`, () => {
    const s = initial(0, 'rep')
    step(s, 'call')
    step(s, 'script:0')
    for (const card of cast) step(s, 'pick:' + card)
    assert.equal(performance(preview(s)!), cue)
    const control = structuredClone(s)
    step(control, 'settle')

    step(s, 'raise')
    assert.equal(s.editions.length, 0)
    const resumed = JSON.parse(JSON.stringify(s)) as typeof s
    step(resumed, 'curtain')
    assert.throws(() => step(resumed, 'curtain'))
    assert.deepEqual(resumed.history[0]?.direction, { cue, promoted, reward: 'none', amount: 0 })

    // A returning cast receives its usual review without another opening or reward.
    for (const night of [resumed, control]) {
      for (const action of ['advance', 'call', 'settle']) step(night, action)
    }
    assert.equal(resumed.history.length, 1)
    assert.deepEqual(resumed.editions, control.editions)
    assert.deepEqual(resumed.log, control.log)
    assert.deepEqual(resumed.weekly, control.weekly)
    assert.equal(resumed.stars, control.stars)
    assert.deepEqual(resumed.rng, control.rng)
  })
}
