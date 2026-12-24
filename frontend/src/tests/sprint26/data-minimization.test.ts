import { checkDataMinimization } from '../../modules/sprint26/data-minimization';

describe('checkDataMinimization', () => {
  it('passes valid data_minimization_val readings within [90, 100] pct_min', () => {
    const res = checkDataMinimization({ targetId: 'privacy-26-a', reading: 95.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkDataMinimization({ targetId: 'privacy-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkDataMinimization({ targetId: '', reading: 95.0 })).toThrow('targetId');
    expect(() => checkDataMinimization({ targetId: 'privacy-26-c', reading: -2 })).toThrow('data_minimization_val');
  });
});
