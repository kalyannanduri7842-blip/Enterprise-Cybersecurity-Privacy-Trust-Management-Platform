import { verifyOsPatchLagD } from '../../modules/sprint100/os-patch-lag-d';

describe('verifyOsPatchLagD', () => {
  it('passes valid os_patch_lag_d_val inside [0, 10] days_lag', () => {
    const res = verifyOsPatchLagD({ subjectId: 'zerotrust-100-a', measured: 5.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 10 and invalid inputs', () => {
    expect(verifyOsPatchLagD({ subjectId: 'zerotrust-100-b', measured: 14.0 }).passed).toBe(false);
    expect(() => verifyOsPatchLagD({ subjectId: '', measured: 5.0 })).toThrow('subjectId');
    expect(() => verifyOsPatchLagD({ subjectId: 'zerotrust-100-c', measured: -3 })).toThrow('os_patch_lag_d_val');
  });
});
