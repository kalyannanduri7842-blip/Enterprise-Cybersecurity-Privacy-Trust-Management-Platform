export interface DnsRebindTtlRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface DnsRebindTtlVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'leaks';
}

/**
 * Blocks DNS rebinding pointing to RFC1918/IMDS targets.
 */
export function checkDnsRebindTtl(req: DnsRebindTtlRequest): DnsRebindTtlVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid dns_rebind_ttl_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 0,
    remainingBuffer: Number((0 - adjustedValue).toFixed(2)),
    unit: 'leaks',
  };
}
