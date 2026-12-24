export interface JwtClockSkewSecRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface JwtClockSkewSecVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'seconds';
}

/**
 * Restricts token validation leeway cleanly under 60s.
 */
export function checkJwtClockSkewSec(req: JwtClockSkewSecRequest): JwtClockSkewSecVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid jwt_clock_skew_sec_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 60,
    remainingBuffer: Number((60 - adjustedValue).toFixed(2)),
    unit: 'seconds',
  };
}
