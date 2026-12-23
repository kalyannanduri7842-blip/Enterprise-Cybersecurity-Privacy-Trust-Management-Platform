import { evaluateDormantKeyPrune } from '../../modules/sprint25/dormant-key-prune';

describe('evaluateDormantKeyPrune', () => {
  it('approves nominal dormant_key_prune_score values inside [0, 60] idle_days', () => {
    const ok = evaluateDormantKeyPrune({ entityKey: 'iam-101', observedMetric: 30.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 60 and rejects negative inputs', () => {
    const over = evaluateDormantKeyPrune({ entityKey: 'iam-102', observedMetric: 75.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateDormantKeyPrune({ entityKey: '', observedMetric: 30.0 })).toThrow('entityKey');
    expect(() => evaluateDormantKeyPrune({ entityKey: 'iam-103', observedMetric: -1 })).toThrow('dormant_key_prune_score');
  });
});
