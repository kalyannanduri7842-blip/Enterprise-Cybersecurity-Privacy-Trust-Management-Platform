import { verifyDiskFveVerified } from '../../modules/sprint100/disk-fve-verified';

describe('verifyDiskFveVerified', () => {
  it('passes valid disk_fve_verified_val inside [100, 100] pct', () => {
    const res = verifyDiskFveVerified({ subjectId: 'zerotrust-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyDiskFveVerified({ subjectId: 'zerotrust-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyDiskFveVerified({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyDiskFveVerified({ subjectId: 'zerotrust-100-c', measured: -3 })).toThrow('disk_fve_verified_val');
  });
});
