import { verifyTamperVerifyRps } from '../../modules/sprint100/tamper-verify-rps';

describe('verifyTamperVerifyRps', () => {
  it('passes valid tamper_verify_rps_val inside [1000, 50000] links_sec', () => {
    const res = verifyTamperVerifyRps({ subjectId: 'audit-100-a', measured: 25500.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 50000 and invalid inputs', () => {
    expect(verifyTamperVerifyRps({ subjectId: 'audit-100-b', measured: 62250.0 }).passed).toBe(false);
    expect(() => verifyTamperVerifyRps({ subjectId: '', measured: 25500.0 })).toThrow('subjectId');
    expect(() => verifyTamperVerifyRps({ subjectId: 'audit-100-c', measured: -3 })).toThrow('tamper_verify_rps_val');
  });
});
