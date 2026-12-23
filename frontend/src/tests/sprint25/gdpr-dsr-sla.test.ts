import { evaluateGdprDsrSla } from '../../modules/sprint25/gdpr-dsr-sla';

describe('evaluateGdprDsrSla', () => {
  it('approves nominal gdpr_dsr_sla_score values inside [1, 30] days', () => {
    const ok = evaluateGdprDsrSla({ entityKey: 'privacy-101', observedMetric: 15.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 30 and rejects negative inputs', () => {
    const over = evaluateGdprDsrSla({ entityKey: 'privacy-102', observedMetric: 37.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateGdprDsrSla({ entityKey: '', observedMetric: 15.5 })).toThrow('entityKey');
    expect(() => evaluateGdprDsrSla({ entityKey: 'privacy-103', observedMetric: -1 })).toThrow('gdpr_dsr_sla_score');
  });
});
