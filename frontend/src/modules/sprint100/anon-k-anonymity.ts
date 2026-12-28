export interface AnonKAnonymityParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface AnonKAnonymityReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'k_group';
}

/**
 * Prevents single-user re-identification in exports.
 */
export function verifyAnonKAnonymity(params: AnonKAnonymityParams): AnonKAnonymityReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid anon_k_anonymity_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 10 && normalizedValue <= 1000,
    ceilingMargin: Number((1000 - normalizedValue).toFixed(2)),
    unit: 'k_group',
  };
}
