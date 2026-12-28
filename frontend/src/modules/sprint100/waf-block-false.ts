export interface WafBlockFalseParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface WafBlockFalseReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_fp';
}

/**
 * Balances strict OWASP rules with clean UX.
 */
export function verifyWafBlockFalse(params: WafBlockFalseParams): WafBlockFalseReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid waf_block_false_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 0.5,
    ceilingMargin: Number((0.5 - normalizedValue).toFixed(2)),
    unit: 'pct_fp',
  };
}
