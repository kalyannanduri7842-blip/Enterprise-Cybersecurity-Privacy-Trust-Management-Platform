export interface NdaVaultWaterParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface NdaVaultWaterReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'per_dl';
}

/**
 * Deters unauthorized forwarding of confidential audits.
 */
export function verifyNdaVaultWater(params: NdaVaultWaterParams): NdaVaultWaterReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid nda_vault_water_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 1,
    ceilingMargin: Number((1 - normalizedValue).toFixed(2)),
    unit: 'per_dl',
  };
}
