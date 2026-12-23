export interface PiiRedactionCoverageInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface PiiRedactionCoverageResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'pct';
}

/**
 * Verifies audit log sanitization coverage on outbound streams.
 */
export function evaluatePiiRedactionCoverage(input: PiiRedactionCoverageInput): PiiRedactionCoverageResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite pii_redaction_coverage_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 98 && effectiveValue <= 100;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((100 - effectiveValue).toFixed(2)),
    unit: 'pct',
  };
}
