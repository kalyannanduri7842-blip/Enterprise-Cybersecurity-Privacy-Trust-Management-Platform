import { checkPasskeyAaguidCheck } from '../../modules/sprint26/passkey-aaguid-check';

describe('checkPasskeyAaguidCheck', () => {
  it('passes valid passkey_aaguid_check_val readings within [95, 100] pct_mfa', () => {
    const res = checkPasskeyAaguidCheck({ targetId: 'auth-26-a', reading: 97.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkPasskeyAaguidCheck({ targetId: 'auth-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkPasskeyAaguidCheck({ targetId: '', reading: 97.5 })).toThrow('targetId');
    expect(() => checkPasskeyAaguidCheck({ targetId: 'auth-26-c', reading: -2 })).toThrow('passkey_aaguid_check_val');
  });
});
