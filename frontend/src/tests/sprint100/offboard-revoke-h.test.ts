import { verifyOffboardRevokeH } from '../../modules/sprint100/offboard-revoke-h';

describe('verifyOffboardRevokeH', () => {
  it('passes valid offboard_revoke_h_val inside [0.05, 1] hours', () => {
    const res = verifyOffboardRevokeH({ subjectId: 'soc2-100-a', measured: 0.53 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1 and invalid inputs', () => {
    expect(verifyOffboardRevokeH({ subjectId: 'soc2-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyOffboardRevokeH({ subjectId: '', measured: 0.53 })).toThrow('subjectId');
    expect(() => verifyOffboardRevokeH({ subjectId: 'soc2-100-c', measured: -3 })).toThrow('offboard_revoke_h_val');
  });
});
