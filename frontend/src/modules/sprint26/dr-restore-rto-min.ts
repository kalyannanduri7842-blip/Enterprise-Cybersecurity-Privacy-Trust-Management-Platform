export interface DrRestoreRtoMinRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface DrRestoreRtoMinVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'minutes';
}

/**
 * Validates full tenant vault restore test inside 45 mins.
 */
export function checkDrRestoreRtoMin(req: DrRestoreRtoMinRequest): DrRestoreRtoMinVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid dr_restore_rto_min_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 5 && adjustedValue <= 45,
    remainingBuffer: Number((45 - adjustedValue).toFixed(2)),
    unit: 'minutes',
  };
}
