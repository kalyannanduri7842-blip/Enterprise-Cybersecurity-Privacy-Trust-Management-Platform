export interface GcmIvNonceUniqueRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface GcmIvNonceUniqueVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'ops_key';
}

/**
 * Monitors per-key encryption invocation count safety cap.
 */
export function checkGcmIvNonceUnique(req: GcmIvNonceUniqueRequest): GcmIvNonceUniqueVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid gcm_iv_nonce_unique_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 10000000,
    remainingBuffer: Number((10000000 - adjustedValue).toFixed(2)),
    unit: 'ops_key',
  };
}
