import { deleteSyncValue, getSyncValue, setSyncValue } from '../db/client.js'
import type { RebalanceDirection } from '../types.js'
import { rebalanceOorDirection } from './rebalance.js'

const KEY_PREFIX = 'oor_alert:'

export interface OorAlertState {
  direction: RebalanceDirection | null
  /** First time the current OOR direction was seen. */
  since: number | null
  /** Last OOR alert sent for the current excursion. */
  lastAlertAt: number | null
  /** True once any OOR alert was sent in this excursion; gates the recovery alert. */
  alerted: boolean
}

export interface OorAlertOptions {
  upThresholdPct: number
  downDelayMs: number
  repeatMs: number
}

export type OorAlertAction = 'alert-up' | 'alert-down' | 'recovered' | 'none'

export interface OorAlertResult {
  action: OorAlertAction
  next: OorAlertState
  /** How far above the upper bin's price the active bin is, in percent (up direction only). */
  upDistancePct: number | null
  /** How long the position was out of range (set on recovered). */
  oorDurationMs: number | null
}

export const EMPTY_OOR_STATE: OorAlertState = { direction: null, since: null, lastAlertAt: null, alerted: false }

/** Percent price distance of activeBin above upperBin: (1 + binStep/10000)^(active - upper) - 1. */
export function upDistancePct(activeBinId: number, upperBinId: number, binStep: number): number {
  if (!Number.isFinite(binStep) || binStep <= 0) return 0
  return (Math.pow(1 + binStep / 10_000, activeBinId - upperBinId) - 1) * 100
}

export function evaluateOorAlert(input: {
  active: number | undefined
  lower: number | undefined
  upper: number | undefined
  /** Required only when the position is out of range above. */
  binStep: number | null
  now: number
  prev: OorAlertState
  options: OorAlertOptions
}): OorAlertResult {
  const { now, prev, options } = input
  const direction = rebalanceOorDirection(input.active, input.lower, input.upper)

  if (!direction) {
    // In range (or data unavailable-treated as in range only when bins are valid).
    if (input.active === undefined || input.lower === undefined || input.upper === undefined) {
      return { action: 'none', next: prev, upDistancePct: null, oorDurationMs: null }
    }
    const recovered = prev.direction !== null && prev.alerted
    return {
      action: recovered ? 'recovered' : 'none',
      next: EMPTY_OOR_STATE,
      upDistancePct: null,
      oorDurationMs: recovered && prev.since !== null ? now - prev.since : null,
    }
  }

  const since = prev.direction === direction && prev.since !== null ? prev.since : now
  // A direction change starts a fresh alert cadence.
  const lastAlertAt = prev.direction === direction ? prev.lastAlertAt : null
  let distance: number | null = null

  let qualifies: boolean
  if (direction === 'up') {
    distance = input.binStep !== null ? upDistancePct(input.active!, input.upper!, input.binStep) : null
    qualifies = distance !== null && distance >= options.upThresholdPct
  } else {
    qualifies = now - since >= options.downDelayMs
  }

    const due = lastAlertAt === null || now - lastAlertAt >= options.repeatMs
  if (qualifies && due) {
    return {
      action: direction === 'up' ? 'alert-up' : 'alert-down',
      next: { direction, since, lastAlertAt: now, alerted: true },
      upDistancePct: distance,
      oorDurationMs: now - since,
    }
  }
  return {
    action: 'none',
    next: { direction, since, lastAlertAt, alerted: prev.alerted },
    upDistancePct: distance,
    oorDurationMs: null,
  }
}

export function loadOorAlertState(positionPubkey: string): OorAlertState {
  const raw = getSyncValue(`${KEY_PREFIX}${positionPubkey}`)
  if (!raw) return EMPTY_OOR_STATE
  try {
    const parsed = JSON.parse(raw) as Partial<OorAlertState>
    return {
      direction: parsed.direction === 'up' || parsed.direction === 'down' ? parsed.direction : null,
      since: Number.isSafeInteger(parsed.since) ? parsed.since as number : null,
      lastAlertAt: Number.isSafeInteger(parsed.lastAlertAt) ? parsed.lastAlertAt as number : null,
      alerted: parsed.alerted === true,
    }
  } catch {
    return EMPTY_OOR_STATE
  }
}

export function saveOorAlertState(positionPubkey: string, state: OorAlertState): void {
  const key = `${KEY_PREFIX}${positionPubkey}`
  if (state.direction === null && state.since === null && state.lastAlertAt === null && !state.alerted) {
    deleteSyncValue(key)
    return
  }
  setSyncValue(key, JSON.stringify(state))
}

export function clearOorAlertState(positionPubkey: string): void {
  deleteSyncValue(`${KEY_PREFIX}${positionPubkey}`)
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}
