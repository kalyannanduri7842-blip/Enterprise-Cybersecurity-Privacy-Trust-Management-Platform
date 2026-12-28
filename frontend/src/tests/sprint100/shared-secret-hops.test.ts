import { verifySharedSecretHops } from '../../modules/sprint100/shared-secret-hops';

describe('verifySharedSecretHops', () => {
  it('passes valid shared_secret_hops_val inside [0, 2] hops', () => {
    const res = verifySharedSecretHops({ subjectId: 'vault-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 2 and invalid inputs', () => {
    expect(verifySharedSecretHops({ subjectId: 'vault-100-b', measured: 6.0 }).passed).toBe(false);
    expect(() => verifySharedSecretHops({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifySharedSecretHops({ subjectId: 'vault-100-c', measured: -3 })).toThrow('shared_secret_hops_val');
  });
});
