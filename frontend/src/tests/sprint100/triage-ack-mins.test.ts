import { verifyTriageAckMins } from '../../modules/sprint100/triage-ack-mins';

describe('verifyTriageAckMins', () => {
  it('passes valid triage_ack_mins_val inside [1, 5] minutes', () => {
    const res = verifyTriageAckMins({ subjectId: 'incident-100-a', measured: 3.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 5 and invalid inputs', () => {
    expect(verifyTriageAckMins({ subjectId: 'incident-100-b', measured: 9.0 }).passed).toBe(false);
    expect(() => verifyTriageAckMins({ subjectId: '', measured: 3.0 })).toThrow('subjectId');
    expect(() => verifyTriageAckMins({ subjectId: 'incident-100-c', measured: -3 })).toThrow('triage_ack_mins_val');
  });
});
