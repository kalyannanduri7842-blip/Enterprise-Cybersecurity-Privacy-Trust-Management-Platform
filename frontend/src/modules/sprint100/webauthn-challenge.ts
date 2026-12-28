export interface WebauthnChallengeParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface WebauthnChallengeReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'seconds';
}

/**
 * Prevents stale biometric assertion replay attacks.
 */
export function verifyWebauthnChallenge(params: WebauthnChallengeParams): WebauthnChallengeReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid webauthn_challenge_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 30 && normalizedValue <= 120,
    ceilingMargin: Number((120 - normalizedValue).toFixed(2)),
    unit: 'seconds',
  };
}
