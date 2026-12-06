import assert from 'node:assert/strict'
import test from 'node:test'
import { EMPTY_OOR_STATE, evaluateOorAlert, upDistancePct, type OorAlertState } from '../src/meteora/oorAlert.js'

const options = { upThresholdPct: 5, downDelayMs: 30_000, repeatMs: 300_000 }
// binStep 100 => 1% per bin
const base = { lower: 100, upper: 110, binStep: 100, options }

test('upDistancePct compounds per bin', () => {
  assert.ok(Math.abs(upDistancePct(115, 110, 100) - 5.101) < 0.01)
  assert.equal(upDistancePct(110, 110, 100), 0)
})

test('in range with no history does nothing', () => {
  const r = evaluateOorAlert({ ...base, active: 105, now: 1000, prev: EMPTY_OOR_STATE })
  assert.equal(r.action, 'none')
})

test('up below threshold does not alert, at threshold alerts', () => {
  const below = evaluateOorAlert({ ...base, active: 114, now: 1000, prev: EMPTY_OOR_STATE })
  assert.equal(below.action, 'none')
  assert.equal(below.next.direction, 'up')
  const at = evaluateOorAlert({ ...base, active: 115, now: 2000, prev: below.next })
  assert.equal(at.action, 'alert-up')
  assert.equal(at.next.lastAlertAt, 2000)
})

test('down waits 30s then alerts', () => {
  const first = evaluateOorAlert({ ...base, active: 95, now: 1000, prev: EMPTY_OOR_STATE })
  assert.equal(first.action, 'none')
  const early = evaluateOorAlert({ ...base, active: 95, now: 30_999, prev: first.next })
  assert.equal(early.action, 'none')
  const late = evaluateOorAlert({ ...base, active: 95, now: 31_000, prev: early.next })
  assert.equal(late.action, 'alert-down')
})

test('repeats only every 5 minutes', () => {
  const prev: OorAlertState = { direction: 'down', since: 0, lastAlertAt: 40_000, alerted: true }
  assert.equal(evaluateOorAlert({ ...base, active: 95, now: 339_999, prev }).action, 'none')
  assert.equal(evaluateOorAlert({ ...base, active: 95, now: 340_000, prev }).action, 'alert-down')
})

test('recovery alerts only after a prior OOR alert', () => {
  const alerted: OorAlertState = { direction: 'down', since: 0, lastAlertAt: 40_000, alerted: true }
  const rec = evaluateOorAlert({ ...base, active: 105, now: 100_000, prev: alerted })
  assert.equal(rec.action, 'recovered')
  assert.equal(rec.oorDurationMs, 100_000)
  assert.deepEqual(rec.next, EMPTY_OOR_STATE)

  const silent: OorAlertState = { direction: 'down', since: 0, lastAlertAt: null, alerted: false }
  const none = evaluateOorAlert({ ...base, active: 105, now: 10_000, prev: silent })
  assert.equal(none.action, 'none')
  assert.deepEqual(none.next, EMPTY_OOR_STATE)
})

test('direction flip alerts immediately once qualified', () => {
  const prev: OorAlertState = { direction: 'up', since: 0, lastAlertAt: 10_000, alerted: true }
  const r = evaluateOorAlert({ ...base, active: 95, now: 20_000, prev })
  assert.equal(r.action, 'none') // down must stay 30s first
  const r2 = evaluateOorAlert({ ...base, active: 95, now: 50_000, prev: r.next })
  assert.equal(r2.action, 'alert-down')
})

test('missing bin data keeps previous state', () => {
  const prev: OorAlertState = { direction: 'down', since: 5, lastAlertAt: 6, alerted: true }
  const r = evaluateOorAlert({ ...base, active: undefined, now: 1000, prev })
  assert.equal(r.action, 'none')
  assert.deepEqual(r.next, prev)
})
