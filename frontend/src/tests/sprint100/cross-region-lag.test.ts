import { verifyCrossRegionLag } from '../../modules/sprint100/cross-region-lag';

describe('verifyCrossRegionLag', () => {
  it('passes valid cross_region_lag_val inside [0.5, 5] minutes', () => {
    const res = verifyCrossRegionLag({ subjectId: 'backup-100-a', measured: 2.75 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 5 and invalid inputs', () => {
    expect(verifyCrossRegionLag({ subjectId: 'backup-100-b', measured: 9.0 }).passed).toBe(false);
    expect(() => verifyCrossRegionLag({ subjectId: '', measured: 2.75 })).toThrow('subjectId');
    expect(() => verifyCrossRegionLag({ subjectId: 'backup-100-c', measured: -3 })).toThrow('cross_region_lag_val');
  });
});
