import { verifyRsaKeyMinBits } from '../../modules/sprint100/rsa-key-min-bits';

describe('verifyRsaKeyMinBits', () => {
  it('passes valid rsa_key_min_bits_val inside [3072, 4096] bits', () => {
    const res = verifyRsaKeyMinBits({ subjectId: 'crypto-100-a', measured: 3584.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 4096 and invalid inputs', () => {
    expect(verifyRsaKeyMinBits({ subjectId: 'crypto-100-b', measured: 4352.0 }).passed).toBe(false);
    expect(() => verifyRsaKeyMinBits({ subjectId: '', measured: 3584.0 })).toThrow('subjectId');
    expect(() => verifyRsaKeyMinBits({ subjectId: 'crypto-100-c', measured: -3 })).toThrow('rsa_key_min_bits_val');
  });
});
