export interface BreachNotifyHoursRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface BreachNotifyHoursVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'hours';
}

/**
 * Tracks regulatory notification readiness inside 72h.
 */
export function checkBreachNotifyHours(req: BreachNotifyHoursRequest): BreachNotifyHoursVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid breach_notify_hours_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 72,
    remainingBuffer: Number((72 - adjustedValue).toFixed(2)),
    unit: 'hours',
  };
}
