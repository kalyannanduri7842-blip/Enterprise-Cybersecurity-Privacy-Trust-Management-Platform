import { evaluateCspDirectiveCoverage } from '../../modules/sprint25/csp-directive-coverage';

describe('evaluateCspDirectiveCoverage', () => {
  it('approves nominal csp_directive_coverage_score values inside [95, 100] pct', () => {
    const ok = evaluateCspDirectiveCoverage({ entityKey: 'headers-101', observedMetric: 97.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateCspDirectiveCoverage({ entityKey: 'headers-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateCspDirectiveCoverage({ entityKey: '', observedMetric: 97.5 })).toThrow('entityKey');
    expect(() => evaluateCspDirectiveCoverage({ entityKey: 'headers-103', observedMetric: -1 })).toThrow('csp_directive_coverage_score');
  });
});
