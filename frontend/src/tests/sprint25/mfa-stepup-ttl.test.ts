import { evaluateMfaStepupTtl } from '../../modules/sprint25/mfa-stepup-ttl';

describe('evaluateMfaStepupTtl', () => {
  it('approves nominal mfa_stepup_ttl_score values inside [5, 30] minutes', () => {
    const ok = evaluateMfaStepupTtl({ entityKey: 'auth-101', observedMetric: 17.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 30 and rejects negative inputs', () => {
    const over = evaluateMfaStepupTtl({ entityKey: 'auth-102', observedMetric: 36.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateMfaStepupTtl({ entityKey: '', observedMetric: 17.5 })).toThrow('entityKey');
    expect(() => evaluateMfaStepupTtl({ entityKey: 'auth-103', observedMetric: -1 })).toThrow('mfa_stepup_ttl_score');
  });
});
