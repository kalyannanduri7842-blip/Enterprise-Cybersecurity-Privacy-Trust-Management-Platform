export interface Tier1Soc2ValidParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface Tier1Soc2ValidReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'months_age';
}

/**
 * Rejects stale vendor compliance reports >12 months.
 */
export function verifyTier1Soc2Valid(params: Tier1Soc2ValidParams): Tier1Soc2ValidReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid tier1_soc2_valid_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 12,
    ceilingMargin: Number((12 - normalizedValue).toFixed(2)),
    unit: 'months_age',
  };
}
