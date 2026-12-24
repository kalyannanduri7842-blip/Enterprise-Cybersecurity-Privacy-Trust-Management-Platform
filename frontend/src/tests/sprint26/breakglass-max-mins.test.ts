import { checkBreakglassMaxMins } from '../../modules/sprint26/breakglass-max-mins';

describe('checkBreakglassMaxMins', () => {
  it('passes valid breakglass_max_mins_val readings within [5, 60] minutes', () => {
    const res = checkBreakglassMaxMins({ targetId: 'iam-26-a', reading: 32.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 60 and validates bounds', () => {
    expect(checkBreakglassMaxMins({ targetId: 'iam-26-b', reading: 73.75 }).passed).toBe(false);
    expect(() => checkBreakglassMaxMins({ targetId: '', reading: 32.5 })).toThrow('targetId');
    expect(() => checkBreakglassMaxMins({ targetId: 'iam-26-c', reading: -2 })).toThrow('breakglass_max_mins_val');
  });
});
