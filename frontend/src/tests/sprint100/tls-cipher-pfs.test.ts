import { verifyTlsCipherPfs } from '../../modules/sprint100/tls-cipher-pfs';

describe('verifyTlsCipherPfs', () => {
  it('passes valid tls_cipher_pfs_val inside [100, 100] pct_pfs', () => {
    const res = verifyTlsCipherPfs({ subjectId: 'crypto-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyTlsCipherPfs({ subjectId: 'crypto-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyTlsCipherPfs({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyTlsCipherPfs({ subjectId: 'crypto-100-c', measured: -3 })).toThrow('tls_cipher_pfs_val');
  });
});
