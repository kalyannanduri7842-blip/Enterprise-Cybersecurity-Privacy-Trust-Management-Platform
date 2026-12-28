import { verifySbomSignVerify } from '../../modules/sprint100/sbom-sign-verify';

describe('verifySbomSignVerify', () => {
  it('passes valid sbom_sign_verify_val inside [100, 100] pct', () => {
    const res = verifySbomSignVerify({ subjectId: 'vuln-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifySbomSignVerify({ subjectId: 'vuln-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifySbomSignVerify({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifySbomSignVerify({ subjectId: 'vuln-100-c', measured: -3 })).toThrow('sbom_sign_verify_val');
  });
});
