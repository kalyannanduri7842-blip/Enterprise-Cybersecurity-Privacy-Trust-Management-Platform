export interface DpiaRiskScoreParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface DpiaRiskScoreReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'risk_pts';
}

/**
 * Enforces structured privacy-by-design reviews.
 */
export function verifyDpiaRiskScore(params: DpiaRiskScoreParams): DpiaRiskScoreReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid dpia_risk_score_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 14,
    ceilingMargin: Number((14 - normalizedValue).toFixed(2)),
    unit: 'risk_pts',
  };
}
