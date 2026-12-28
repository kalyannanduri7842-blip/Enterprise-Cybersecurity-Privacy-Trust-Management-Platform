import { verifyConsentAuditSig } from '../../modules/sprint100/consent-audit-sig';

describe('verifyConsentAuditSig', () => {
  it('passes valid consent_audit_sig_val inside [100, 100] pct', () => {
    const res = verifyConsentAuditSig({ subjectId: 'privacy-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyConsentAuditSig({ subjectId: 'privacy-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyConsentAuditSig({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyConsentAuditSig({ subjectId: 'privacy-100-c', measured: -3 })).toThrow('consent_audit_sig_val');
  });
});
