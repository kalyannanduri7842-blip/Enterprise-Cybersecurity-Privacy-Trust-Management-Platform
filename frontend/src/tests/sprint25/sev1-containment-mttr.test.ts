import { evaluateSev1ContainmentMttr } from '../../modules/sprint25/sev1-containment-mttr';

describe('evaluateSev1ContainmentMttr', () => {
  it('approves nominal sev1_containment_mttr_score values inside [1, 20] minutes', () => {
    const ok = evaluateSev1ContainmentMttr({ entityKey: 'incident-101', observedMetric: 10.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 20 and rejects negative inputs', () => {
    const over = evaluateSev1ContainmentMttr({ entityKey: 'incident-102', observedMetric: 25.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateSev1ContainmentMttr({ entityKey: '', observedMetric: 10.5 })).toThrow('entityKey');
    expect(() => evaluateSev1ContainmentMttr({ entityKey: 'incident-103', observedMetric: -1 })).toThrow('sev1_containment_mttr_score');
  });
});
