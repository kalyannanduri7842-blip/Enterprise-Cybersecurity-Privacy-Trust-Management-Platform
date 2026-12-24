export interface CookieConsentTtlRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface CookieConsentTtlVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'days';
}

/**
 * Requires fresh explicit tracking consent <=180 days.
 */
export function checkCookieConsentTtl(req: CookieConsentTtlRequest): CookieConsentTtlVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid cookie_consent_ttl_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 180,
    remainingBuffer: Number((180 - adjustedValue).toFixed(2)),
    unit: 'days',
  };
}
