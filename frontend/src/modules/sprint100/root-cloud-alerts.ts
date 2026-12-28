export interface RootCloudAlertsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface RootCloudAlertsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'seconds';
}

/**
 * Enforces zero-tolerance production root monitoring.
 */
export function verifyRootCloudAlerts(params: RootCloudAlertsParams): RootCloudAlertsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid root_cloud_alerts_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 30,
    ceilingMargin: Number((30 - normalizedValue).toFixed(2)),
    unit: 'seconds',
  };
}
