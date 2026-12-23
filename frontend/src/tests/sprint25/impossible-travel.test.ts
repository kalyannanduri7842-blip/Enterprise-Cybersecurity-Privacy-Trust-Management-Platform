import { evaluateImpossibleTravel } from '../../modules/sprint25/impossible-travel';

describe('evaluateImpossibleTravel', () => {
  it('approves nominal impossible_travel_score values inside [0, 900] km_per_hr', () => {
    const ok = evaluateImpossibleTravel({ entityKey: 'auth-101', observedMetric: 450.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 900 and rejects negative inputs', () => {
    const over = evaluateImpossibleTravel({ entityKey: 'auth-102', observedMetric: 1125.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateImpossibleTravel({ entityKey: '', observedMetric: 450.0 })).toThrow('entityKey');
    expect(() => evaluateImpossibleTravel({ entityKey: 'auth-103', observedMetric: -1 })).toThrow('impossible_travel_score');
  });
});
