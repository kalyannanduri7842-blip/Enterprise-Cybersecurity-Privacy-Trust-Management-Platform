import { evaluateGitEntropyScan } from '../../modules/sprint25/git-entropy-scan';

describe('evaluateGitEntropyScan', () => {
  it('approves nominal git_entropy_scan_score values inside [0, 0] findings', () => {
    const ok = evaluateGitEntropyScan({ entityKey: 'secrets-101', observedMetric: 0.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 0 and rejects negative inputs', () => {
    const over = evaluateGitEntropyScan({ entityKey: 'secrets-102', observedMetric: 5.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateGitEntropyScan({ entityKey: '', observedMetric: 0.0 })).toThrow('entityKey');
    expect(() => evaluateGitEntropyScan({ entityKey: 'secrets-103', observedMetric: -1 })).toThrow('git_entropy_scan_score');
  });
});
