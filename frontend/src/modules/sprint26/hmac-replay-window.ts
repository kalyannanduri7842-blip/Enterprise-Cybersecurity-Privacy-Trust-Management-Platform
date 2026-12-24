export interface HmacReplayWindowRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface HmacReplayWindowVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'seconds';
}

/**
 * Rejects signed security webhooks older than 180s.
 */
export function checkHmacReplayWindow(req: HmacReplayWindowRequest): HmacReplayWindowVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid hmac_replay_window_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 180,
    remainingBuffer: Number((180 - adjustedValue).toFixed(2)),
    unit: 'seconds',
  };
}
