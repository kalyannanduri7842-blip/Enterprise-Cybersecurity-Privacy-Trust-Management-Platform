import { checkPolicyAckRate } from '../../modules/sprint26/policy-ack-rate';

describe('checkPolicyAckRate', () => {
  it('passes valid policy_ack_rate_val readings within [98, 100] pct', () => {
    const res = checkPolicyAckRate({ targetId: 'soc2-26-a', reading: 99.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkPolicyAckRate({ targetId: 'soc2-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkPolicyAckRate({ targetId: '', reading: 99.0 })).toThrow('targetId');
    expect(() => checkPolicyAckRate({ targetId: 'soc2-26-c', reading: -2 })).toThrow('policy_ack_rate_val');
  });
});
