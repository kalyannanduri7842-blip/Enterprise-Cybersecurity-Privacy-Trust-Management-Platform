export interface VaultAutolockSecRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface VaultAutolockSecVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'seconds';
}

/**
 * Locks decrypted client session state inside 300 seconds.
 */
export function checkVaultAutolockSec(req: VaultAutolockSecRequest): VaultAutolockSecVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid vault_autolock_sec_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 30 && adjustedValue <= 300,
    remainingBuffer: Number((300 - adjustedValue).toFixed(2)),
    unit: 'seconds',
  };
}
