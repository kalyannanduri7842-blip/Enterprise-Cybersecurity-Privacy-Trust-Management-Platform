export interface LookalikeDomainDistInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface LookalikeDomainDistResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'edit_dist';
}

/**
 * Scores corporate brand typosquatting suspicion on inbound URLs.
 */
export function evaluateLookalikeDomainDist(input: LookalikeDomainDistInput): LookalikeDomainDistResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite lookalike_domain_dist_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 3 && effectiveValue <= 50;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((50 - effectiveValue).toFixed(2)),
    unit: 'edit_dist',
  };
}
