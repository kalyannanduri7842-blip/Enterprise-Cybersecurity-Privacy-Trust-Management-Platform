import { evaluateTprmIsoReadiness } from '../../modules/sprint25/tprm-iso-readiness';

describe('evaluateTprmIsoReadiness', () => {
  it('approves nominal tprm_iso_readiness_score values inside [78, 100] score', () => {
    const ok = evaluateTprmIsoReadiness({ entityKey: 'vendor-101', observedMetric: 89.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateTprmIsoReadiness({ entityKey: 'vendor-102', observedMetric: 105.5 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateTprmIsoReadiness({ entityKey: '', observedMetric: 89.0 })).toThrow('entityKey');
    expect(() => evaluateTprmIsoReadiness({ entityKey: 'vendor-103', observedMetric: -1 })).toThrow('tprm_iso_readiness_score');
  });
});
