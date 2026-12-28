import { verifyEnvTemplateSync } from '../../modules/sprint100/env-template-sync';

describe('verifyEnvTemplateSync', () => {
  it('passes valid env_template_sync_val inside [100, 100] pct', () => {
    const res = verifyEnvTemplateSync({ subjectId: 'secrets-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyEnvTemplateSync({ subjectId: 'secrets-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyEnvTemplateSync({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyEnvTemplateSync({ subjectId: 'secrets-100-c', measured: -3 })).toThrow('env_template_sync_val');
  });
});
