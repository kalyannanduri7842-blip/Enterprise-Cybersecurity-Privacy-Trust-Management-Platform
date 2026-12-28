import { verifyEdrHeartbeatM } from '../../modules/sprint100/edr-heartbeat-m';

describe('verifyEdrHeartbeatM', () => {
  it('passes valid edr_heartbeat_m_val inside [1, 15] minutes', () => {
    const res = verifyEdrHeartbeatM({ subjectId: 'zerotrust-100-a', measured: 8.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 15 and invalid inputs', () => {
    expect(verifyEdrHeartbeatM({ subjectId: 'zerotrust-100-b', measured: 19.0 }).passed).toBe(false);
    expect(() => verifyEdrHeartbeatM({ subjectId: '', measured: 8.0 })).toThrow('subjectId');
    expect(() => verifyEdrHeartbeatM({ subjectId: 'zerotrust-100-c', measured: -3 })).toThrow('edr_heartbeat_m_val');
  });
});
