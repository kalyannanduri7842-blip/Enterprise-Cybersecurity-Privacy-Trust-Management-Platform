export interface EgressPayloadMbRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface EgressPayloadMbVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'rows';
}

/**
 * Triggers DLP review on single downloads >10k PII rows.
 */
export function checkEgressPayloadMb(req: EgressPayloadMbRequest): EgressPayloadMbVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid egress_payload_mb_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 10000,
    remainingBuffer: Number((10000 - adjustedValue).toFixed(2)),
    unit: 'rows',
  };
}
