export interface CvssCriticalSlaInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface CvssCriticalSlaResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'hours';
}

/**
 * Tracks remediation turnaround on critical production CVEs.
 */
export function evaluateCvssCriticalSla(input: CvssCriticalSlaInput): CvssCriticalSlaResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite cvss_critical_sla_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 1 && effectiveValue <= 48;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((48 - effectiveValue).toFixed(2)),
    unit: 'hours',
  };
}
