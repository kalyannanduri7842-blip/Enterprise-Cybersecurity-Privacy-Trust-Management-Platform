export interface MfaStepupTtlInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface MfaStepupTtlResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'minutes';
}

/**
 * Restricts elevated break-glass security sessions under 30m.
 */
export function evaluateMfaStepupTtl(input: MfaStepupTtlInput): MfaStepupTtlResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite mfa_stepup_ttl_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 5 && effectiveValue <= 30;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((30 - effectiveValue).toFixed(2)),
    unit: 'minutes',
  };
}
