export interface CriticalKevHoursParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CriticalKevHoursReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'hours';
}

/**
 * Prioritizes actively exploited runtime vulnerabilities.
 */
export function verifyCriticalKevHours(params: CriticalKevHoursParams): CriticalKevHoursReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid critical_kev_hours_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 24,
    ceilingMargin: Number((24 - normalizedValue).toFixed(2)),
    unit: 'hours',
  };
}
