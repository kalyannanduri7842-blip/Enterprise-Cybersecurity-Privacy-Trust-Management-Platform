export interface Sev1ContainmentMttrInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface Sev1ContainmentMttrResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'minutes';
}

/**
 * Tracks mean time to isolate compromised sessions inside 20m.
 */
export function evaluateSev1ContainmentMttr(input: Sev1ContainmentMttrInput): Sev1ContainmentMttrResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite sev1_containment_mttr_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 1 && effectiveValue <= 20;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((20 - effectiveValue).toFixed(2)),
    unit: 'minutes',
  };
}
