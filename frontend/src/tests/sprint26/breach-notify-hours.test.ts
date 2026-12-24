import { checkBreachNotifyHours } from '../../modules/sprint26/breach-notify-hours';

describe('checkBreachNotifyHours', () => {
  it('passes valid breach_notify_hours_val readings within [1, 72] hours', () => {
    const res = checkBreachNotifyHours({ targetId: 'privacy-26-a', reading: 36.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 72 and validates bounds', () => {
    expect(checkBreachNotifyHours({ targetId: 'privacy-26-b', reading: 89.75 }).passed).toBe(false);
    expect(() => checkBreachNotifyHours({ targetId: '', reading: 36.5 })).toThrow('targetId');
    expect(() => checkBreachNotifyHours({ targetId: 'privacy-26-c', reading: -2 })).toThrow('breach_notify_hours_val');
  });
});
