export interface Argon2MemMibParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface Argon2MemMibReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'MiB';
}

/**
 * Resists GPU brute-forcing of user master passphrases.
 */
export function verifyArgon2MemMib(params: Argon2MemMibParams): Argon2MemMibReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid argon2_mem_mib_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 64 && normalizedValue <= 512,
    ceilingMargin: Number((512 - normalizedValue).toFixed(2)),
    unit: 'MiB',
  };
}
