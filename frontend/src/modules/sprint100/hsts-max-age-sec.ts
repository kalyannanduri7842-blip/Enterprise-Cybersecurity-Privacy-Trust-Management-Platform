export interface HstsMaxAgeSecParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface HstsMaxAgeSecReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'seconds';
}

/**
 * Requires 1-year HTTPS HSTS preload directive.
 */
export function verifyHstsMaxAgeSec(params: HstsMaxAgeSecParams): HstsMaxAgeSecReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid hsts_max_age_sec_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 31536000 && normalizedValue <= 63072000,
    ceilingMargin: Number((63072000 - normalizedValue).toFixed(2)),
    unit: 'seconds',
  };
}
