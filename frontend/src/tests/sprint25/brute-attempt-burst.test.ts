import { evaluateBruteAttemptBurst } from '../../modules/sprint25/brute-attempt-burst';

describe('evaluateBruteAttemptBurst', () => {
  it('approves nominal brute_attempt_burst_score values inside [0, 10] fails_min', () => {
    const ok = evaluateBruteAttemptBurst({ entityKey: 'siem-101', observedMetric: 5.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 10 and rejects negative inputs', () => {
    const over = evaluateBruteAttemptBurst({ entityKey: 'siem-102', observedMetric: 15.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateBruteAttemptBurst({ entityKey: '', observedMetric: 5.0 })).toThrow('entityKey');
    expect(() => evaluateBruteAttemptBurst({ entityKey: 'siem-103', observedMetric: -1 })).toThrow('brute_attempt_burst_score');
  });
});
