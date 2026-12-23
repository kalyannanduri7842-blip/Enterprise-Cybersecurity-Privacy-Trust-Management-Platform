export interface SecretEntropyBitsInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface SecretEntropyBitsResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'bits';
}

/**
 * Blocks weak passwords falling below 64-bit entropy floor.
 */
export function evaluateSecretEntropyBits(input: SecretEntropyBitsInput): SecretEntropyBitsResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite secret_entropy_bits_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 64 && effectiveValue <= 256;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((256 - effectiveValue).toFixed(2)),
    unit: 'bits',
  };
}
