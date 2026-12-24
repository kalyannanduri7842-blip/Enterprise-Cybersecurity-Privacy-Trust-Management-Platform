import { checkSlaAvailability } from '../../modules/sprint26/sla-availability';

describe('checkSlaAvailability', () => {
  it('passes valid sla_availability_val readings within [99.95, 100] pct', () => {
    const res = checkSlaAvailability({ targetId: 'trust-26-a', reading: 99.97 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkSlaAvailability({ targetId: 'trust-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkSlaAvailability({ targetId: '', reading: 99.97 })).toThrow('targetId');
    expect(() => checkSlaAvailability({ targetId: 'trust-26-c', reading: -2 })).toThrow('sla_availability_val');
  });
});
