import { checkReferrerPolicyChk } from '../../modules/sprint26/referrer-policy-chk';

describe('checkReferrerPolicyChk', () => {
  it('passes valid referrer_policy_chk_val readings within [95, 100] pct', () => {
    const res = checkReferrerPolicyChk({ targetId: 'headers-26-a', reading: 97.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkReferrerPolicyChk({ targetId: 'headers-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkReferrerPolicyChk({ targetId: '', reading: 97.5 })).toThrow('targetId');
    expect(() => checkReferrerPolicyChk({ targetId: 'headers-26-c', reading: -2 })).toThrow('referrer_policy_chk_val');
  });
});
