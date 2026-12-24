import { checkJwtClockSkewSec } from '../../modules/sprint26/jwt-clock-skew-sec';

describe('checkJwtClockSkewSec', () => {
  it('passes valid jwt_clock_skew_sec_val readings within [0, 60] seconds', () => {
    const res = checkJwtClockSkewSec({ targetId: 'auth-26-a', reading: 30.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 60 and validates bounds', () => {
    expect(checkJwtClockSkewSec({ targetId: 'auth-26-b', reading: 75.0 }).passed).toBe(false);
    expect(() => checkJwtClockSkewSec({ targetId: '', reading: 30.0 })).toThrow('targetId');
    expect(() => checkJwtClockSkewSec({ targetId: 'auth-26-c', reading: -2 })).toThrow('jwt_clock_skew_sec_val');
  });
});
