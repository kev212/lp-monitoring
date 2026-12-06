export type PositionStatus = 'opening' | 'discovering' | 'monitoring' | 'exiting' | 'closed' | 'error'
export type BasisConfidence = 'high' | 'medium' | 'low'
export type StrategyType = 'single_side_quote' | 'single_side_token' | 'balanced' | 'unknown'
export type TokenSide = 'X' | 'Y'
export type EventType = 'POSITION_INIT' | 'ADD_LIQUIDITY' | 'REMOVE_LIQUIDITY' | 'CLAIM_FEE' | 'CLAIM_REWARD' | 'CLOSE_POSITION' | 'UNKNOWN'
export type TriggerType = 'TP' | 'SL' | 'TRAILING_STOP' | 'BIN_RANGE' | 'MANUAL' | 'RUNNER_ENTRY_DRIFT' | 'RUNNER_CYCLE'
export type OpenLiquidityStrategyName = 'spot' | 'curve' | 'bidask'
export type ExitStatus = 'pending_remove' | 'removed' | 'swap_pending' | 'completed' | 'failed'
export type QuoteCurrency = 'SOL' | 'USDC'
export type RebalanceDirection = 'up' | 'down'
export type RebalanceMode = 'up' | 'down' | 'both'

export type RiskSettingField = 'sl' | 'tp' | 'trail_arm' | 'trail_drop' | 'dd_tp' | 'rebal_tp' | 'rebal_sl'

export interface GlobalRiskSettings {
  slPercent: number
  tpPercent: number
  trailingEnabled: boolean
  trailingActivationPct: number
  trailingStopDropPct: number
  ddLockTpPercent: number
  rebalanceTpPercent: number | null
  rebalanceSlPercent: number | null
  revision: number
  updatedAt: number
}

export interface PositionRow {
  positionPubkey: string
  poolPubkey: string
  tokenXMint: string
  tokenYMint: string
  tokenXSymbol: string
  tokenYSymbol: string
  owner: string
  quoteCurrency: QuoteCurrency
  basisQuote: number
  basisConfidence: BasisConfidence
  tpPercent: number
  slPercent: number
  status: PositionStatus
  triggerConfirmations: number
  peakPnlPercent: number
  trailingDisabled: boolean
  binRangeDisabled: boolean
  positionRiskRevision: number
  trailingActivated: boolean
  lastPnlPercent: number | null
  lastEstimatedExitQuote: number | null
  lastSeenAt: number
  strategy: StrategyType
  precisionCurveEnabled: boolean
  precisionCurveLastActiveBin: number | null
  precisionCurveLastReshapeAt: number | null
  precisionCurveBusy: boolean
  precisionCurveThresholdBins: number
  precisionCurveRangeHalf: number
  precisionCurveMovementLog: number[]
  precisionCurveRecoveryUntil: number | null
  flipModeEnabled: boolean
  flipModeBusy: boolean
  flipModeLastProgressPct: number | null
  flipModeLastActiveBin: number | null
  flipModeLastFlipAt: number | null
  flipModeRecoveryUntil: number | null
  flipModePendingAdd: boolean
  flipModePendingTokenMint: string | null
  flipModePendingTokenSide: TokenSide | null
  flipModePendingTokenAmount: string | null
  flipModePendingProgressPct: number | null
  flipModePendingActiveBin: number | null
  flipModePendingSince: number | null
  flipModePendingAttempts: number
  flipModePendingLastError: string | null
  drawdownTpOverrideActive: boolean
  autoRebalanceEnabled: boolean
  rebalanceMode: RebalanceMode
  rebalanceOorSince: number | null
  rebalanceOorDirection: RebalanceDirection | null
  rebalanceBusy: boolean
  rebalanceLastAt: number | null
  createdAt: number
  updatedAt: number
}

export interface PositionEventRow {
  positionPubkey: string
  signature: string
  blockTime: number
  eventType: EventType
  tokenXDelta: string
  tokenYDelta: string
  solDelta: string
  basisSolDelta: number
  confidence: BasisConfidence
  rawSummary: string
  createdAt: number
}

export interface ExecutionRow {
  positionPubkey: string
  triggerType: TriggerType
  triggerPnlPercent: number
  quoteCurrency: QuoteCurrency
  basisQuote: number
  estimatedExitQuote: number
  removeLiqSig: string | null
  swapSig: string | null
  finalQuoteReceived: number | null
  finalSolReceived?: number | null
  status: ExitStatus
  errorMessage: string | null
  createdAt: number
  updatedAt: number
}

export interface ExitCompletionNotification {
  executionId: number
  positionPubkey: string
  pair: string
  triggerType: TriggerType
  quoteCurrency: QuoteCurrency
  receivedQuote: number
  rentRefundSol: number
  removeLiqSig: string | null
  swapSig: string | null
  createdAt: number
}

export interface Config {
  solanaRpcUrl: string
  solanaWsUrl: string
  solanaRpcFallbackUrl: string
  solanaRpcSecondaryFallbackUrl: string
  solanaPrivateKey: string
  jupiterApiKey: string
  jupiterSwapBaseUrl: string
  telegramBotToken: string
  telegramChatId: string
  telegramUserId: string
  telegramManualTradingEnabled: boolean
  telegramConfirmTtlMs: number
  defaultTpPercent: number
  defaultSlPercent: number
  pollIntervalMs: number
  triggerConfirmations: number
  maxRetries: number
  exitCooldownMs: number
  maxSwapSlippageBps: number
  removeConfirmTimeoutMs: number
  swapConfirmTimeoutMs: number
  exitRecoveryPollMs: number
  exitFinalityReviewTimeoutMs: number
  trailingActivationPct: number
  trailingStopDropPct: number
  recheckDelayMs: number
  lpAgentApiKey: string
  binRangeCloseEnabled: boolean
  binRangePnlThreshold: number
  binRangeMaxDistance: number
  binRangeDistanceRatio: number
  maxDrawdownThreshold: number
  maxDrawdownTpOverride: number
  flipModeInitialTriggerPct: number
  flipModeRepeatStepPct: number
  rebalanceOorMinutes: number
  raydiumEnabled: boolean
  oorAlertEnabled: boolean
  oorAlertUpPct: number
  oorAlertDownDelaySec: number
  oorAlertRepeatMin: number
  raydiumRebalanceMode: RebalanceMode
  raydiumSlippageBps: number
  raydiumPollMs: number
  raydiumComputeUnitPrice: number
  raydiumRebalanceWindowMinutes: number
  raydiumSwapSlippageBps: number
  raydiumSwapMaxImpactPct: number
  raydiumLiquidityBufferPct: number
  raydiumRebalanceCooldownMs: number
  raydiumCloseComputeUnitLimit: number
  raydiumAtomicComputeUnitLimit: number
  openMaxPriceMoveBins: number
  openSolFeeReserve: number
  runnerAgentEnabled: boolean
  runnerAlertSecret: string
  runnerAlertBind: string
  runnerAlertPort: number
  runnerOpenAmountSol: number
  runnerRangePercent: number
  runnerStrategy: OpenLiquidityStrategyName
  runnerMaxActive: number
  runnerMaxWins: number
  runnerMinMcapUsd: number
  runnerMinHolders: number
  runnerMinFeeSol: number
  runnerMaxAthDrop: number
  runnerMaxDlmmTvlUsd: number
  runnerReopenMinVol5mUsd: number
  runnerExitMinVol5mUsd: number
  runnerPoolWaitMs: number
  runnerPoolPollMs: number
  runnerFollowupPollMs: number
  runnerGpaRefreshMs: number
  runnerFirstOpenRetryMax: number
  runnerFirstChaseMax: number
  runnerEntryDriftPct: number
  gmgnApiKey: string
  dbPath: string
  logLevel: string
}
