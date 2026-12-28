export interface OutboundZipDepthParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface OutboundZipDepthReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'levels';
}

/**
 * Stops DLP scanner evasion via deep recursion.
 */
export function verifyOutboundZipDepth(params: OutboundZipDepthParams): OutboundZipDepthReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid outbound_zip_depth_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 4,
    ceilingMargin: Number((4 - normalizedValue).toFixed(2)),
    unit: 'levels',
  };
}
