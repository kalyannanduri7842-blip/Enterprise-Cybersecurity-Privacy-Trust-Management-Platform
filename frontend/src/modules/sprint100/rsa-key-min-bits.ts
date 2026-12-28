export interface RsaKeyMinBitsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface RsaKeyMinBitsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'bits';
}

/**
 * Future-proofs long-lived PKI root & signing keys.
 */
export function verifyRsaKeyMinBits(params: RsaKeyMinBitsParams): RsaKeyMinBitsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid rsa_key_min_bits_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 3072 && normalizedValue <= 4096,
    ceilingMargin: Number((4096 - normalizedValue).toFixed(2)),
    unit: 'bits',
  };
}
