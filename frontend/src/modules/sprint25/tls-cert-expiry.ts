export interface TlsCertExpiryInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface TlsCertExpiryResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'days_left';
}

/**
 * Alerts platform PKI ops ahead of certificate expiration.
 */
export function evaluateTlsCertExpiry(input: TlsCertExpiryInput): TlsCertExpiryResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite tls_cert_expiry_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 15 && effectiveValue <= 365;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((365 - effectiveValue).toFixed(2)),
    unit: 'days_left',
  };
}
