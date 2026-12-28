import { verifyAnonKAnonymity } from '../../modules/sprint100/anon-k-anonymity';

describe('verifyAnonKAnonymity', () => {
  it('passes valid anon_k_anonymity_val inside [10, 1000] k_group', () => {
    const res = verifyAnonKAnonymity({ subjectId: 'privacy-100-a', measured: 505.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1000 and invalid inputs', () => {
    expect(verifyAnonKAnonymity({ subjectId: 'privacy-100-b', measured: 1247.5 }).passed).toBe(false);
    expect(() => verifyAnonKAnonymity({ subjectId: '', measured: 505.0 })).toThrow('subjectId');
    expect(() => verifyAnonKAnonymity({ subjectId: 'privacy-100-c', measured: -3 })).toThrow('anon_k_anonymity_val');
  });
});
