export interface LogIngestLagSecRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface LogIngestLagSecVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'seconds';
}

/**
 * Monitors security event collection lag under 15s.
 */
export function checkLogIngestLagSec(req: LogIngestLagSecRequest): LogIngestLagSecVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid log_ingest_lag_sec_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 15,
    remainingBuffer: Number((15 - adjustedValue).toFixed(2)),
    unit: 'seconds',
  };
}
