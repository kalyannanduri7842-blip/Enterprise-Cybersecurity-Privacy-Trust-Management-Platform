export interface KeyRotationAgeInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface KeyRotationAgeResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'days';
}

/**
 * Enforces maximum 90-day rotation cadence on vault secrets.
 */
export function evaluateKeyRotationAge(input: KeyRotationAgeInput): KeyRotationAgeResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite key_rotation_age_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 1 && effectiveValue <= 90;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((90 - effectiveValue).toFixed(2)),
    unit: 'days',
  };
}
