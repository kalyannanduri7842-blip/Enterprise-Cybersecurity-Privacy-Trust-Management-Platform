export interface TamperVerifyRpsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface TamperVerifyRpsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'links_sec';
}

/**
 * Scales compliance verification across huge trails.
 */
export function verifyTamperVerifyRps(params: TamperVerifyRpsParams): TamperVerifyRpsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid tamper_verify_rps_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1000 && normalizedValue <= 50000,
    ceilingMargin: Number((50000 - normalizedValue).toFixed(2)),
    unit: 'links_sec',
  };
}
