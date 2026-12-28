import { verifyForensicSnapH } from '../../modules/sprint100/forensic-snap-h';

describe('verifyForensicSnapH', () => {
  it('passes valid forensic_snap_h_val inside [0.1, 1] hours', () => {
    const res = verifyForensicSnapH({ subjectId: 'incident-100-a', measured: 0.55 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1 and invalid inputs', () => {
    expect(verifyForensicSnapH({ subjectId: 'incident-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyForensicSnapH({ subjectId: '', measured: 0.55 })).toThrow('subjectId');
    expect(() => verifyForensicSnapH({ subjectId: 'incident-100-c', measured: -3 })).toThrow('forensic_snap_h_val');
  });
});
