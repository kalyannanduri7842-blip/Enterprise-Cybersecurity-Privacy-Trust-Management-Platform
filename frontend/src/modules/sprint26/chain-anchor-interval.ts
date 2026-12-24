export interface ChainAnchorIntervalRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface ChainAnchorIntervalVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'hours';
}

/**
 * Anchors SHA-256 log roots every <=6 hours cleanly.
 */
export function checkChainAnchorInterval(req: ChainAnchorIntervalRequest): ChainAnchorIntervalVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid chain_anchor_interval_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 6,
    remainingBuffer: Number((6 - adjustedValue).toFixed(2)),
    unit: 'hours',
  };
}
