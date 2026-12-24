export interface KekHsmAttestationRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface KekHsmAttestationVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'days';
}

/**
 * Enforces annual master HSM KEK rotation inside 365 days.
 */
export function checkKekHsmAttestation(req: KekHsmAttestationRequest): KekHsmAttestationVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid kek_hsm_attestation_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 365,
    remainingBuffer: Number((365 - adjustedValue).toFixed(2)),
    unit: 'days',
  };
}
