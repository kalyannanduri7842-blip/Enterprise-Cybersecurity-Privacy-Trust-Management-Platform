export interface TriageAckMinsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface TriageAckMinsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'minutes';
}

/**
 * Meets enterprise customer security addendum SLAs.
 */
export function verifyTriageAckMins(params: TriageAckMinsParams): TriageAckMinsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid triage_ack_mins_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 5,
    ceilingMargin: Number((5 - normalizedValue).toFixed(2)),
    unit: 'minutes',
  };
}
