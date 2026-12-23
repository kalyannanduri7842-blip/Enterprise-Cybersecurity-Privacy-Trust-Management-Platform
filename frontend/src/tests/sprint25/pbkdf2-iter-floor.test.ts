import { evaluatePbkdf2IterFloor } from '../../modules/sprint25/pbkdf2-iter-floor';

describe('evaluatePbkdf2IterFloor', () => {
  it('approves nominal pbkdf2_iter_floor_score values inside [100, 600] k_iters', () => {
    const ok = evaluatePbkdf2IterFloor({ entityKey: 'crypto-101', observedMetric: 350.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 600 and rejects negative inputs', () => {
    const over = evaluatePbkdf2IterFloor({ entityKey: 'crypto-102', observedMetric: 725.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluatePbkdf2IterFloor({ entityKey: '', observedMetric: 350.0 })).toThrow('entityKey');
    expect(() => evaluatePbkdf2IterFloor({ entityKey: 'crypto-103', observedMetric: -1 })).toThrow('pbkdf2_iter_floor_score');
  });
});
