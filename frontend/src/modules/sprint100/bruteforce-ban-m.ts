export interface BruteforceBanMParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface BruteforceBanMReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'minutes';
}

/**
 * Stops distributed distributed password spraying waves.
 */
export function verifyBruteforceBanM(params: BruteforceBanMParams): BruteforceBanMReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid bruteforce_ban_m_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 15 && normalizedValue <= 120,
    ceilingMargin: Number((120 - normalizedValue).toFixed(2)),
    unit: 'minutes',
  };
}
