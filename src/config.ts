import dotenv from 'dotenv'
import type { Config, OpenLiquidityStrategyName, RebalanceMode } from './types.js'

dotenv.config()

function envStr(key: string, fallback = ''): string {
  return process.env[key] || fallback
}

function envNum(key: string, fallback: number): number {
  const v = process.env[key]
  if (v === undefined || v === '') return fallback
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

function envBool(key: string, fallback: boolean): boolean {
  const v = process.env[key]
  if (v === undefined || v === '') return fallback
  return v === 'true' || v === '1'
}

const telegramChatId = envStr('TELEGRAM_CHAT_ID')
const openMaxPriceMoveBins = envNum('OPEN_MAX_PRICE_MOVE_BINS', 3)
if (!Number.isInteger(openMaxPriceMoveBins) || openMaxPriceMoveBins < 1 || openMaxPriceMoveBins > 25) {
  throw new Error('OPEN_MAX_PRICE_MOVE_BINS must be an integer between 1 and 25')
}

const runnerStrategyRaw = envStr('RUNNER_STRATEGY', 'spot')
if (!['spot', 'curve', 'bidask'].includes(runnerStrategyRaw)) {
  throw new Error('RUNNER_STRATEGY must be spot, curve, or bidask')
}
const runnerStrategy = runnerStrategyRaw as OpenLiquidityStrategyName
const runnerRangePercent = envNum('RUNNER_RANGE_PERCENT', 40)
if (!Number.isInteger(runnerRangePercent) || runnerRangePercent < 1 || runnerRangePercent > 99) {
  throw new Error('RUNNER_RANGE_PERCENT must be an integer between 1 and 99')
}
const runnerMaxActive = envNum('RUNNER_MAX_ACTIVE', 1)
if (!Number.isInteger(runnerMaxActive) || runnerMaxActive < 1) {
  throw new Error('RUNNER_MAX_ACTIVE must be an integer >= 1')
}
const runnerMaxWins = envNum('RUNNER_MAX_WINS', 3)
if (!Number.isInteger(runnerMaxWins) || runnerMaxWins < 1) {
  throw new Error('RUNNER_MAX_WINS must be an integer >= 1')
}
const runnerAlertPort = envNum('RUNNER_ALERT_PORT', 8787)
if (!Number.isInteger(runnerAlertPort) || runnerAlertPort < 1 || runnerAlertPort > 65535) {
  throw new Error('RUNNER_ALERT_PORT must be an integer between 1 and 65535')
}
const runnerOpenAmountSol = envNum('RUNNER_OPEN_AMOUNT_SOL', 0.5)
if (!(runnerOpenAmountSol > 0)) {
  throw new Error('RUNNER_OPEN_AMOUNT_SOL must be greater than 0')
}
const runnerAgentEnabled = envBool('RUNNER_AGENT_ENABLED', false)
const runnerAlertSecret = envStr('RUNNER_ALERT_SECRET')
if (runnerAgentEnabled && !runnerAlertSecret) {
  throw new Error('RUNNER_ALERT_SECRET is required when RUNNER_AGENT_ENABLED=true')
}

const raydiumRebalanceModeRaw = envStr('RAYDIUM_REBALANCE_MODE', 'both')
if (!['up', 'down', 'both'].includes(raydiumRebalanceModeRaw)) {
  throw new Error('RAYDIUM_REBALANCE_MODE must be up, down, or both')
}
const raydiumRebalanceMode = raydiumRebalanceModeRaw as RebalanceMode
const raydiumSlippageBps = envNum('RAYDIUM_SLIPPAGE_BPS', 100)
if (!Number.isInteger(raydiumSlippageBps) || raydiumSlippageBps < 1 || raydiumSlippageBps > 5000) {
  throw new Error('RAYDIUM_SLIPPAGE_BPS must be an integer between 1 and 5000')
}
const raydiumPollMs = envNum('RAYDIUM_POLL_MS', 15_000)
if (!Number.isInteger(raydiumPollMs) || raydiumPollMs < 5_000) {
  throw new Error('RAYDIUM_POLL_MS must be an integer >= 5000')
}
const raydiumComputeUnitPrice = envNum('RAYDIUM_COMPUTE_UNIT_PRICE', 100_000)
if (!Number.isInteger(raydiumComputeUnitPrice) || raydiumComputeUnitPrice < 0) {
  throw new Error('RAYDIUM_COMPUTE_UNIT_PRICE must be an integer >= 0')
}
const raydiumRebalanceWindowMinutes = envNum('RAYDIUM_REBALANCE_WINDOW_MINUTES', 5)
if (!Number.isInteger(raydiumRebalanceWindowMinutes) || raydiumRebalanceWindowMinutes < 1 || raydiumRebalanceWindowMinutes > 1440) {
  throw new Error('RAYDIUM_REBALANCE_WINDOW_MINUTES must be an integer between 1 and 1440')
}
const raydiumSwapSlippageBps = envNum('RAYDIUM_SWAP_SLIPPAGE_BPS', 50)
if (!Number.isInteger(raydiumSwapSlippageBps) || raydiumSwapSlippageBps < 1 || raydiumSwapSlippageBps > 500) {
  throw new Error('RAYDIUM_SWAP_SLIPPAGE_BPS must be an integer between 1 and 500')
}
const raydiumSwapMaxImpactPct = envNum('RAYDIUM_SWAP_MAX_IMPACT_PCT', 1)
if (!(raydiumSwapMaxImpactPct > 0) || raydiumSwapMaxImpactPct > 10) {
  throw new Error('RAYDIUM_SWAP_MAX_IMPACT_PCT must be greater than 0 and at most 10')
}
const raydiumLiquidityBufferPct = envNum('RAYDIUM_LIQUIDITY_BUFFER_PCT', 98)
if (!(raydiumLiquidityBufferPct > 50) || raydiumLiquidityBufferPct > 100) {
  throw new Error('RAYDIUM_LIQUIDITY_BUFFER_PCT must be greater than 50 and at most 100')
}
const raydiumRebalanceCooldownMs = envNum('RAYDIUM_REBALANCE_COOLDOWN_MS', 600_000)
if (!Number.isInteger(raydiumRebalanceCooldownMs) || raydiumRebalanceCooldownMs < 0) {
  throw new Error('RAYDIUM_REBALANCE_COOLDOWN_MS must be an integer >= 0')
}
const raydiumCloseComputeUnitLimit = envNum('RAYDIUM_CLOSE_COMPUTE_UNIT_LIMIT', 80_000)
if (!Number.isInteger(raydiumCloseComputeUnitLimit) || raydiumCloseComputeUnitLimit < 20_000) {
  throw new Error('RAYDIUM_CLOSE_COMPUTE_UNIT_LIMIT must be an integer >= 20000')
}
const raydiumAtomicComputeUnitLimit = envNum('RAYDIUM_ATOMIC_COMPUTE_UNIT_LIMIT', 400_000)
if (!Number.isInteger(raydiumAtomicComputeUnitLimit) || raydiumAtomicComputeUnitLimit < 100_000 || raydiumAtomicComputeUnitLimit > 1_400_000) {
  throw new Error('RAYDIUM_ATOMIC_COMPUTE_UNIT_LIMIT must be an integer between 100000 and 1400000')
}

const runnerSafetyValues: Array<[string, number, (value: number) => boolean]> = [
  ['RUNNER_MIN_MCAP_USD', envNum('RUNNER_MIN_MCAP_USD', 150_000), value => value > 0],
  ['RUNNER_MIN_HOLDERS', envNum('RUNNER_MIN_HOLDERS', 1_000), value => Number.isInteger(value) && value >= 0],
  ['RUNNER_MIN_FEE_SOL', envNum('RUNNER_MIN_FEE_SOL', 20), value => value >= 0],
  ['RUNNER_MAX_ATH_DROP', envNum('RUNNER_MAX_ATH_DROP', 0.5), value => value >= 0 && value < 1],
  ['RUNNER_MAX_DLMM_TVL_USD', envNum('RUNNER_MAX_DLMM_TVL_USD', 100_000), value => value >= 0],
  ['RUNNER_REOPEN_MIN_VOL_5M_USD', envNum('RUNNER_REOPEN_MIN_VOL_5M_USD', 150_000), value => value >= 0],
  ['RUNNER_EXIT_MIN_VOL_5M_USD', envNum('RUNNER_EXIT_MIN_VOL_5M_USD', 100_000), value => value >= 0],
  ['RUNNER_POOL_WAIT_MS', envNum('RUNNER_POOL_WAIT_MS', 900_000), value => Number.isInteger(value) && value > 0],
  ['RUNNER_POOL_POLL_MS', envNum('RUNNER_POOL_POLL_MS', 15_000), value => Number.isInteger(value) && value > 0],
  ['RUNNER_FOLLOWUP_POLL_MS', envNum('RUNNER_FOLLOWUP_POLL_MS', 5_000), value => Number.isInteger(value) && value > 0],
  ['RUNNER_GPA_REFRESH_MS', envNum('RUNNER_GPA_REFRESH_MS', 60_000), value => Number.isInteger(value) && value > 0],
  ['RUNNER_FIRST_OPEN_RETRY_MAX', envNum('RUNNER_FIRST_OPEN_RETRY_MAX', 3), value => Number.isInteger(value) && value >= 1],
  ['RUNNER_FIRST_CHASE_MAX', envNum('RUNNER_FIRST_CHASE_MAX', 3), value => Number.isInteger(value) && value >= 1],
  ['RUNNER_ENTRY_DRIFT_PCT', envNum('RUNNER_ENTRY_DRIFT_PCT', 0.04), value => value >= 0 && value < 1],
]
for (const [name, value, valid] of runnerSafetyValues) {
  if (!Number.isFinite(value) || !valid(value)) throw new Error(`${name} has an unsafe value`)
}

export const config: Config = {
  solanaRpcUrl: envStr('SOLANA_RPC_URL', 'https://api.mainnet-beta.solana.com'),
  solanaWsUrl: envStr('SOLANA_WS_URL'),
  solanaRpcFallbackUrl: envStr('SOLANA_RPC_FALLBACK_URL'),
  solanaRpcSecondaryFallbackUrl: envStr('SOLANA_RPC_SECONDARY_FALLBACK_URL', 'https://api.mainnet-beta.solana.com'),
  solanaPrivateKey: envStr('SOLANA_PRIVATE_KEY'),
  jupiterApiKey: envStr('JUPITER_API_KEY'),
  jupiterSwapBaseUrl: envStr('JUPITER_SWAP_BASE_URL', 'https://api.jup.ag/swap/v2'),
  telegramBotToken: envStr('TELEGRAM_BOT_TOKEN'),
  telegramChatId,
  telegramUserId: envStr('TELEGRAM_USER_ID', telegramChatId.startsWith('-') ? '' : telegramChatId),
  telegramManualTradingEnabled: envBool('TELEGRAM_MANUAL_TRADING_ENABLED', false),
  telegramConfirmTtlMs: envNum('TELEGRAM_CONFIRM_TTL_MS', 120_000),
  defaultTpPercent: envNum('DEFAULT_TP_PERCENT', 10),
  defaultSlPercent: envNum('DEFAULT_SL_PERCENT', -17),
  pollIntervalMs: envNum('POLL_INTERVAL_MS', 2500),
  triggerConfirmations: envNum('TRIGGER_CONFIRMATIONS', 2),
  maxRetries: envNum('MAX_RETRIES', 3),
  exitCooldownMs: envNum('EXIT_COOLDOWN_MS', 15000),
  maxSwapSlippageBps: envNum('MAX_SWAP_SLIPPAGE_BPS', 300),
  removeConfirmTimeoutMs: envNum('REMOVE_CONFIRM_TIMEOUT_MS', 10_000),
  swapConfirmTimeoutMs: envNum('SWAP_CONFIRM_TIMEOUT_MS', 5_000),
  exitRecoveryPollMs: envNum('EXIT_RECOVERY_POLL_MS', 2_000),
  exitFinalityReviewTimeoutMs: envNum('EXIT_FINALITY_REVIEW_TIMEOUT_MS', 60_000),
  trailingActivationPct: envNum('TRAILING_ACTIVATION_PCT', 3),
  trailingStopDropPct: envNum('TRAILING_STOP_DROP_PCT', 1),
  recheckDelayMs: envNum('RECHECK_DELAY_MS', 3000),
  lpAgentApiKey: envStr('LP_AGENT_API_KEY'),
  binRangeCloseEnabled: envBool('BIN_RANGE_CLOSE_ENABLED', true),
  binRangePnlThreshold: envNum('BIN_RANGE_PNL_THRESHOLD', 1.5),
  binRangeMaxDistance: envNum('BIN_RANGE_MAX_DISTANCE', 7),
  binRangeDistanceRatio: envNum('BIN_RANGE_DISTANCE_RATIO', 0.05),
  maxDrawdownThreshold: envNum('MAX_DRAWDOWN_THRESHOLD', -6),
  maxDrawdownTpOverride: envNum('MAX_DRAWDOWN_TP_OVERRIDE', 3),
  flipModeInitialTriggerPct: envNum('FLIP_MODE_INITIAL_TRIGGER_PCT', 40),
  flipModeRepeatStepPct: envNum('FLIP_MODE_REPEAT_STEP_PCT', 10),
  rebalanceOorMinutes: envNum('REBALANCE_OOR_MINUTES', 5),
  raydiumEnabled: envBool('RAYDIUM_ENABLED', false),
  oorAlertEnabled: envBool('OOR_ALERT_ENABLED', true),
  oorAlertUpPct: envNum('OOR_ALERT_UP_PCT', 5),
  oorAlertDownDelaySec: envNum('OOR_ALERT_DOWN_DELAY_SEC', 30),
  oorAlertRepeatMin: envNum('OOR_ALERT_REPEAT_MIN', 5),
  raydiumRebalanceMode,
  raydiumSlippageBps,
  raydiumPollMs,
  raydiumComputeUnitPrice,
  raydiumRebalanceWindowMinutes,
  raydiumSwapSlippageBps,
  raydiumSwapMaxImpactPct,
  raydiumLiquidityBufferPct,
  raydiumRebalanceCooldownMs,
  raydiumCloseComputeUnitLimit,
  raydiumAtomicComputeUnitLimit,
  openMaxPriceMoveBins,
  openSolFeeReserve: envNum('OPEN_SOL_FEE_RESERVE', 0.02),
  runnerAgentEnabled,
  runnerAlertSecret,
  runnerAlertBind: envStr('RUNNER_ALERT_BIND', '127.0.0.1'),
  runnerAlertPort,
  runnerOpenAmountSol,
  runnerRangePercent,
  runnerStrategy,
  runnerMaxActive,
  runnerMaxWins,
  runnerMinMcapUsd: envNum('RUNNER_MIN_MCAP_USD', 150_000),
  runnerMinHolders: envNum('RUNNER_MIN_HOLDERS', 1_000),
  runnerMinFeeSol: envNum('RUNNER_MIN_FEE_SOL', 20),
  runnerMaxAthDrop: envNum('RUNNER_MAX_ATH_DROP', 0.5),
  runnerMaxDlmmTvlUsd: envNum('RUNNER_MAX_DLMM_TVL_USD', 100_000),
  runnerReopenMinVol5mUsd: envNum('RUNNER_REOPEN_MIN_VOL_5M_USD', 150_000),
  runnerExitMinVol5mUsd: envNum('RUNNER_EXIT_MIN_VOL_5M_USD', 100_000),
  runnerPoolWaitMs: envNum('RUNNER_POOL_WAIT_MS', 900_000),
  runnerPoolPollMs: envNum('RUNNER_POOL_POLL_MS', 15_000),
  runnerFollowupPollMs: envNum('RUNNER_FOLLOWUP_POLL_MS', 5_000),
  runnerGpaRefreshMs: envNum('RUNNER_GPA_REFRESH_MS', 60_000),
  runnerFirstOpenRetryMax: envNum('RUNNER_FIRST_OPEN_RETRY_MAX', 3),
  runnerFirstChaseMax: envNum('RUNNER_FIRST_CHASE_MAX', 3),
  runnerEntryDriftPct: envNum('RUNNER_ENTRY_DRIFT_PCT', 0.04),
  gmgnApiKey: envStr('GMGN_API_KEY'),
  dbPath: envStr('DB_PATH', './monitoring-lp.sqlite'),
  logLevel: envStr('LOG_LEVEL', 'info'),
}
