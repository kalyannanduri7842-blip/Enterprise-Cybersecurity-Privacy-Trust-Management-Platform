export interface MtlsSpiffeTtlRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface MtlsSpiffeTtlVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'hours';
}

/**
 * Keeps workload mTLS SVID certificates rotated <=24h.
 */
export function checkMtlsSpiffeTtl(req: MtlsSpiffeTtlRequest): MtlsSpiffeTtlVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid mtls_spiffe_ttl_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 24,
    remainingBuffer: Number((24 - adjustedValue).toFixed(2)),
    unit: 'hours',
  };
}
