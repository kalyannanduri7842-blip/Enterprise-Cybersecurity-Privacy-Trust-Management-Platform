import { verifyKmsAliasHealth } from '../../modules/sprint100/kms-alias-health';

describe('verifyKmsAliasHealth', () => {
  it('passes valid kms_alias_health_val inside [2, 120] ms', () => {
    const res = verifyKmsAliasHealth({ subjectId: 'devops-100-a', measured: 61.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 120 and invalid inputs', () => {
    expect(verifyKmsAliasHealth({ subjectId: 'devops-100-b', measured: 149.5 }).passed).toBe(false);
    expect(() => verifyKmsAliasHealth({ subjectId: '', measured: 61.0 })).toThrow('subjectId');
    expect(() => verifyKmsAliasHealth({ subjectId: 'devops-100-c', measured: -3 })).toThrow('kms_alias_health_val');
  });
});
