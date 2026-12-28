import { verifyMfaPhishProof } from '../../modules/sprint100/mfa-phish-proof';

describe('verifyMfaPhishProof', () => {
  it('passes valid mfa_phish_proof_val inside [90, 100] pct', () => {
    const res = verifyMfaPhishProof({ subjectId: 'analytics-100-a', measured: 95.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyMfaPhishProof({ subjectId: 'analytics-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyMfaPhishProof({ subjectId: '', measured: 95.0 })).toThrow('subjectId');
    expect(() => verifyMfaPhishProof({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('mfa_phish_proof_val');
  });
});
