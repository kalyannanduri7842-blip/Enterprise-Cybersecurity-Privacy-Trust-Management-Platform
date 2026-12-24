import { checkCanaryHoneyTrip } from '../../modules/sprint26/canary-honey-trip';

describe('checkCanaryHoneyTrip', () => {
  it('passes valid canary_honey_trip_val readings within [0, 0] hits', () => {
    const res = checkCanaryHoneyTrip({ targetId: 'siem-26-a', reading: 0.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 0 and validates bounds', () => {
    expect(checkCanaryHoneyTrip({ targetId: 'siem-26-b', reading: 4.0 }).passed).toBe(false);
    expect(() => checkCanaryHoneyTrip({ targetId: '', reading: 0.0 })).toThrow('targetId');
    expect(() => checkCanaryHoneyTrip({ targetId: 'siem-26-c', reading: -2 })).toThrow('canary_honey_trip_val');
  });
});
