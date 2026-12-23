export interface Pbkdf2IterFloorInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface Pbkdf2IterFloorResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'k_iters';
}

/**
 * Enforces minimum 100k+ key derivation iterations.
 */
export function evaluatePbkdf2IterFloor(input: Pbkdf2IterFloorInput): Pbkdf2IterFloorResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite pbkdf2_iter_floor_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 100 && effectiveValue <= 600;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((600 - effectiveValue).toFixed(2)),
    unit: 'k_iters',
  };
}
