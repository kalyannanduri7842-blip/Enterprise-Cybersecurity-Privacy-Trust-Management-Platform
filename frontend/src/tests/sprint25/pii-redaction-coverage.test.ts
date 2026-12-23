import { evaluatePiiRedactionCoverage } from '../../modules/sprint25/pii-redaction-coverage';

describe('evaluatePiiRedactionCoverage', () => {
  it('approves nominal pii_redaction_coverage_score values inside [98, 100] pct', () => {
    const ok = evaluatePiiRedactionCoverage({ entityKey: 'dlp-101', observedMetric: 99.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluatePiiRedactionCoverage({ entityKey: 'dlp-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluatePiiRedactionCoverage({ entityKey: '', observedMetric: 99.0 })).toThrow('entityKey');
    expect(() => evaluatePiiRedactionCoverage({ entityKey: 'dlp-103', observedMetric: -1 })).toThrow('pii_redaction_coverage_score');
  });
});
