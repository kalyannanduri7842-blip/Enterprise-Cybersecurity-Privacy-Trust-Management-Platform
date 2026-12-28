import { verifyClockNtpDrift } from '../../modules/sprint100/clock-ntp-drift';

describe('verifyClockNtpDrift', () => {
  it('passes valid clock_ntp_drift_val inside [0, 250] ms', () => {
    const res = verifyClockNtpDrift({ subjectId: 'audit-100-a', measured: 125.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 250 and invalid inputs', () => {
    expect(verifyClockNtpDrift({ subjectId: 'audit-100-b', measured: 312.5 }).passed).toBe(false);
    expect(() => verifyClockNtpDrift({ subjectId: '', measured: 125.0 })).toThrow('subjectId');
    expect(() => verifyClockNtpDrift({ subjectId: 'audit-100-c', measured: -3 })).toThrow('clock_ntp_drift_val');
  });
});
